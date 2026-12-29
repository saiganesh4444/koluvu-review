"""Operator-configured integrations. JSON over private pipes, no provider secrets in the client."""
import base64
import json
import os
import re
import smtplib
import ssl
import sys
import urllib.parse as parse
import urllib.request as req
from email.message import EmailMessage

ENV = os.environ


class NoRedirect(req.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def http(url, data=None, token=None, as_json=False):
    headers = {"Accept": "application/json"}
    if token:
        headers["Authorization"] = token
    if data is not None:
        if as_json:
            headers["Content-Type"] = "application/json"
            data = json.dumps(data).encode()
        else:
            data = parse.urlencode(data).encode()
    request = req.Request(url, data=data, headers=headers)
    with req.build_opener(NoRedirect).open(request, timeout=12) as result:
        return json.loads(result.read(2_000_000))


def stripe(path, form=None):
    return http("https://api.stripe.com/v1/" + path, form, "Bearer " + ENV["KOLUVU_STRIPE_KEY"])


def run(d):
    op = d["op"]
    origin = d["origin"]
    if op == "google":
        tokens = http("https://oauth2.googleapis.com/token", {
            "grant_type": "authorization_code", "code": d["code"],
            "redirect_uri": origin + "/connect/google/callback",
            "client_id": ENV["KOLUVU_GOOGLE_ID"], "client_secret": ENV["KOLUVU_GOOGLE_SECRET"]})
        user = http("https://openidconnect.googleapis.com/v1/userinfo", token="Bearer " + tokens["access_token"])
        if user.get("email_verified") is not True or not user.get("sub"):
            raise ValueError("Unverified")
        return {"email": user["email"].lower(), "name": user.get("name") or "Member", "sub": user["sub"]}
    if op == "mail":
        msg = EmailMessage()
        msg["From"] = ENV["KOLUVU_SMTP_FROM"]
        msg["To"] = d["to"]
        msg["Subject"] = d["subject"]
        msg.set_content(d["message"])
        port = int(ENV.get("KOLUVU_SMTP_PORT", "465"))
        host = ENV["KOLUVU_SMTP_HOST"]
        context = ssl.create_default_context()
        smtp = smtplib.SMTP_SSL(host, port, timeout=10, context=context) if port == 465 else smtplib.SMTP(host,port,timeout=10)
        with smtp:
            if port != 465:
                smtp.starttls(context=context)
            if ENV.get("KOLUVU_SMTP_USER"):
                smtp.login(ENV["KOLUVU_SMTP_USER"], ENV["KOLUVU_SMTP_PASSWORD"])
            if smtp.send_message(msg, to_addrs=[d["to"]]):
                raise ValueError("Unaccepted")
        return {"ok": True}
    if op == "checkout":
        data = {"mode": "subscription", "line_items[0][price]": ENV["KOLUVU_STRIPE_PRICE"],
                "line_items[0][quantity]": 1, "client_reference_id": str(d["id"]),
                "success_url": origin + "/dashboard/settings?payment=return",
                "cancel_url": origin + "/dashboard/settings?payment=cancel"}
        if d.get("customer"):
            data["customer"] = d["customer"]
        else:
            data["customer_email"] = d["email"]
        check = stripe("checkout/sessions", data)
        return {"id": check["id"], "url": check["url"]}
    if op == "subscription":
        session = stripe("checkout/sessions/" + parse.quote(d["checkout"],safe=""))
        if session.get("client_reference_id") != str(d["id"]) or session["mode"] != "subscription":
            raise ValueError("Wrong account")
        if session["status"] != "complete":
            return {"status": session["status"],"url":session.get("url")}
        sub = stripe("subscriptions/" + parse.quote(session["subscription"],safe=""))
        if session["customer"] != sub["customer"]:
            raise ValueError("Customer mismatch")
        active = sub["status"] in ("active","trialing") and any(i["price"]["id"] == ENV["KOLUVU_STRIPE_PRICE"] for i in sub["items"]["data"])
        return {"customer": sub["customer"], "status": sub["status"], "active": active}
    if op == "portal":
        data = stripe("billing_portal/sessions", {"customer": d["customer"], "return_url": origin + "/dashboard/settings?payment=return"})
        return {"url": data["url"]}
    if op in ("form","apply"):
        board = d["board"]
        if not re.fullmatch(r"[a-zA-Z0-9_-]+", board) or not re.fullmatch(r"\d+",d["job"]):
            raise ValueError("Unsupported job")
        key = json.loads(ENV["KOLUVU_GREENHOUSE_KEYS"])[board]
        endpoint = "https://boards-api.greenhouse.io/v1/boards/" + board + "/jobs/" + d["job"]
        info = http(endpoint + "?questions=true")
        if not key or info.get("title") != d["title"] or info.get("absolute_url")!=d["url"]:
            raise ValueError("Listing changed")
        questions = []
        # Require employer handoff for files, data compliance, demographics, location or complex widgets.
        if info.get("data_compliance") or info.get("location_questions") or info.get("demographic_questions"):
            return {"supported":False}
        for q in info.get("questions",[]) + info.get("compliance",[]):
            fields=q.get("fields",[])
            if any(f.get("name") in ("first_name","last_name","email","resume_text","cover_letter_text") for f in fields):
                continue
            field=next((f for f in fields if f.get("type") in ("input_text","textarea","multi_value_single_select")),None)
            if not field:
                if q["required"]:
                    return {"supported":False}
                continue
            if not re.fullmatch(r"question_\d+|phone",field["name"]):
                if q["required"]:
                    return {"supported":False}
                continue
            questions.append({"name":field["name"],"label":q["label"],"required":q["required"],"choices":field.get("values",[])})
        if op=="form":
            return {"supported":True,"questions":questions}
        if questions!=d["questions"]:
            return {"supported":False}
        body={k:d[k] for k in ("first_name","last_name","email","resume_text","cover_letter_text")}
        for q in questions:
            answer=d["answers"].get(q["name"],"").strip()
            if not answer:
                if q["required"]:
                    raise ValueError("Missing answer")
                continue
            if q["choices"] and not any(str(v["value"])==answer for v in q["choices"]):
                raise ValueError("Invalid choice")
            body[q["name"]]=answer
        receipt=http(endpoint,body,"Basic "+base64.b64encode((key+":").encode()).decode(),True)
        if not receipt.get("success"):
            raise ValueError("Check with employer")
        return {"accepted":True}
    raise ValueError("Unsupported operation")


if __name__ == "__main__":
    try:
        if ENV.get("KOLUVU_DEMO")=="1":
            raise ValueError("Demo mode")
        print(json.dumps(run(json.load(sys.stdin))))
    except Exception:
        print('{"error":true}')
        sys.exit(1)
