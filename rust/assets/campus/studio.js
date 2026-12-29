var kc=Object.create;var hs=Object.defineProperty;var Ic=Object.getOwnPropertyDescriptor;var bc=Object.getOwnPropertyNames;var Cc=Object.getPrototypeOf,Sc=Object.prototype.hasOwnProperty;var ra=(e,t)=>()=>(t||e((t={exports:{}}).exports,t),t.exports);var Pc=(e,t,a,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of bc(t))!Sc.call(e,o)&&o!==a&&hs(e,o,{get:()=>t[o],enumerable:!(r=Ic(t,o))||r.enumerable});return e};var At=(e,t,a)=>(a=e!=null?kc(Cc(e)):{},Pc(t||!e||!e.__esModule?hs(a,"default",{value:e,enumerable:!0}):a,e));var Ps=ra(U=>{"use strict";var ir=Symbol.for("react.element"),Ac=Symbol.for("react.portal"),Nc=Symbol.for("react.fragment"),Mc=Symbol.for("react.strict_mode"),Dc=Symbol.for("react.profiler"),Tc=Symbol.for("react.provider"),Fc=Symbol.for("react.context"),Bc=Symbol.for("react.forward_ref"),Ec=Symbol.for("react.suspense"),qc=Symbol.for("react.memo"),Oc=Symbol.for("react.lazy"),gs=Symbol.iterator;function Uc(e){return e===null||typeof e!="object"?null:(e=gs&&e[gs]||e["@@iterator"],typeof e=="function"?e:null)}var ys={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},ws=Object.assign,Ls={};function Ca(e,t,a){this.props=e,this.context=t,this.refs=Ls,this.updater=a||ys}Ca.prototype.isReactComponent={};Ca.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};Ca.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function ks(){}ks.prototype=Ca.prototype;function $l(e,t,a){this.props=e,this.context=t,this.refs=Ls,this.updater=a||ys}var Rl=$l.prototype=new ks;Rl.constructor=$l;ws(Rl,Ca.prototype);Rl.isPureReactComponent=!0;var xs=Array.isArray,Is=Object.prototype.hasOwnProperty,Kl={current:null},bs={key:!0,ref:!0,__self:!0,__source:!0};function Cs(e,t,a){var r,o={},l=null,n=null;if(t!=null)for(r in t.ref!==void 0&&(n=t.ref),t.key!==void 0&&(l=""+t.key),t)Is.call(t,r)&&!bs.hasOwnProperty(r)&&(o[r]=t[r]);var s=arguments.length-2;if(s===1)o.children=a;else if(1<s){for(var u=Array(s),p=0;p<s;p++)u[p]=arguments[p+2];o.children=u}if(e&&e.defaultProps)for(r in s=e.defaultProps,s)o[r]===void 0&&(o[r]=s[r]);return{$$typeof:ir,type:e,key:l,ref:n,props:o,_owner:Kl.current}}function zc(e,t){return{$$typeof:ir,type:e.type,key:t,ref:e.ref,props:e.props,_owner:e._owner}}function Xl(e){return typeof e=="object"&&e!==null&&e.$$typeof===ir}function Hc(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(a){return t[a]})}var vs=/\/+/g;function Gl(e,t){return typeof e=="object"&&e!==null&&e.key!=null?Hc(""+e.key):t.toString(36)}function xo(e,t,a,r,o){var l=typeof e;(l==="undefined"||l==="boolean")&&(e=null);var n=!1;if(e===null)n=!0;else switch(l){case"string":case"number":n=!0;break;case"object":switch(e.$$typeof){case ir:case Ac:n=!0}}if(n)return n=e,o=o(n),e=r===""?"."+Gl(n,0):r,xs(o)?(a="",e!=null&&(a=e.replace(vs,"$&/")+"/"),xo(o,t,a,"",function(p){return p})):o!=null&&(Xl(o)&&(o=zc(o,a+(!o.key||n&&n.key===o.key?"":(""+o.key).replace(vs,"$&/")+"/")+e)),t.push(o)),1;if(n=0,r=r===""?".":r+":",xs(e))for(var s=0;s<e.length;s++){l=e[s];var u=r+Gl(l,s);n+=xo(l,t,a,u,o)}else if(u=Uc(e),typeof u=="function")for(e=u.call(e),s=0;!(l=e.next()).done;)l=l.value,u=r+Gl(l,s++),n+=xo(l,t,a,u,o);else if(l==="object")throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.");return n}function go(e,t,a){if(e==null)return e;var r=[],o=0;return xo(e,r,"","",function(l){return t.call(a,l,o++)}),r}function jc(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(a){(e._status===0||e._status===-1)&&(e._status=1,e._result=a)},function(a){(e._status===0||e._status===-1)&&(e._status=2,e._result=a)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var Ce={current:null},vo={transition:null},_c={ReactCurrentDispatcher:Ce,ReactCurrentBatchConfig:vo,ReactCurrentOwner:Kl};function Ss(){throw Error("act(...) is not supported in production builds of React.")}U.Children={map:go,forEach:function(e,t,a){go(e,function(){t.apply(this,arguments)},a)},count:function(e){var t=0;return go(e,function(){t++}),t},toArray:function(e){return go(e,function(t){return t})||[]},only:function(e){if(!Xl(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};U.Component=Ca;U.Fragment=Nc;U.Profiler=Dc;U.PureComponent=$l;U.StrictMode=Mc;U.Suspense=Ec;U.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=_c;U.act=Ss;U.cloneElement=function(e,t,a){if(e==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=ws({},e.props),o=e.key,l=e.ref,n=e._owner;if(t!=null){if(t.ref!==void 0&&(l=t.ref,n=Kl.current),t.key!==void 0&&(o=""+t.key),e.type&&e.type.defaultProps)var s=e.type.defaultProps;for(u in t)Is.call(t,u)&&!bs.hasOwnProperty(u)&&(r[u]=t[u]===void 0&&s!==void 0?s[u]:t[u])}var u=arguments.length-2;if(u===1)r.children=a;else if(1<u){s=Array(u);for(var p=0;p<u;p++)s[p]=arguments[p+2];r.children=s}return{$$typeof:ir,type:e.type,key:o,ref:l,props:r,_owner:n}};U.createContext=function(e){return e={$$typeof:Fc,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Tc,_context:e},e.Consumer=e};U.createElement=Cs;U.createFactory=function(e){var t=Cs.bind(null,e);return t.type=e,t};U.createRef=function(){return{current:null}};U.forwardRef=function(e){return{$$typeof:Bc,render:e}};U.isValidElement=Xl;U.lazy=function(e){return{$$typeof:Oc,_payload:{_status:-1,_result:e},_init:jc}};U.memo=function(e,t){return{$$typeof:qc,type:e,compare:t===void 0?null:t}};U.startTransition=function(e){var t=vo.transition;vo.transition={};try{e()}finally{vo.transition=t}};U.unstable_act=Ss;U.useCallback=function(e,t){return Ce.current.useCallback(e,t)};U.useContext=function(e){return Ce.current.useContext(e)};U.useDebugValue=function(){};U.useDeferredValue=function(e){return Ce.current.useDeferredValue(e)};U.useEffect=function(e,t){return Ce.current.useEffect(e,t)};U.useId=function(){return Ce.current.useId()};U.useImperativeHandle=function(e,t,a){return Ce.current.useImperativeHandle(e,t,a)};U.useInsertionEffect=function(e,t){return Ce.current.useInsertionEffect(e,t)};U.useLayoutEffect=function(e,t){return Ce.current.useLayoutEffect(e,t)};U.useMemo=function(e,t){return Ce.current.useMemo(e,t)};U.useReducer=function(e,t,a){return Ce.current.useReducer(e,t,a)};U.useRef=function(e){return Ce.current.useRef(e)};U.useState=function(e){return Ce.current.useState(e)};U.useSyncExternalStore=function(e,t,a){return Ce.current.useSyncExternalStore(e,t,a)};U.useTransition=function(){return Ce.current.useTransition()};U.version="18.3.1"});var gt=ra((lh,As)=>{"use strict";As.exports=Ps()});var Us=ra(R=>{"use strict";function Zl(e,t){var a=e.length;e.push(t);e:for(;0<a;){var r=a-1>>>1,o=e[r];if(0<yo(o,t))e[r]=t,e[a]=o,a=r;else break e}}function Qe(e){return e.length===0?null:e[0]}function Lo(e){if(e.length===0)return null;var t=e[0],a=e.pop();if(a!==t){e[0]=a;e:for(var r=0,o=e.length,l=o>>>1;r<l;){var n=2*(r+1)-1,s=e[n],u=n+1,p=e[u];if(0>yo(s,a))u<o&&0>yo(p,s)?(e[r]=p,e[u]=a,r=u):(e[r]=s,e[n]=a,r=n);else if(u<o&&0>yo(p,a))e[r]=p,e[u]=a,r=u;else break e}}return t}function yo(e,t){var a=e.sortIndex-t.sortIndex;return a!==0?a:e.id-t.id}typeof performance=="object"&&typeof performance.now=="function"?(Ns=performance,R.unstable_now=function(){return Ns.now()}):(Ql=Date,Ms=Ql.now(),R.unstable_now=function(){return Ql.now()-Ms});var Ns,Ql,Ms,lt=[],Nt=[],Wc=1,_e=null,ye=3,ko=!1,oa=!1,ur=!1,Fs=typeof setTimeout=="function"?setTimeout:null,Bs=typeof clearTimeout=="function"?clearTimeout:null,Ds=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function en(e){for(var t=Qe(Nt);t!==null;){if(t.callback===null)Lo(Nt);else if(t.startTime<=e)Lo(Nt),t.sortIndex=t.expirationTime,Zl(lt,t);else break;t=Qe(Nt)}}function tn(e){if(ur=!1,en(e),!oa)if(Qe(lt)!==null)oa=!0,rn(an);else{var t=Qe(Nt);t!==null&&on(tn,t.startTime-e)}}function an(e,t){oa=!1,ur&&(ur=!1,Bs(dr),dr=-1),ko=!0;var a=ye;try{for(en(t),_e=Qe(lt);_e!==null&&(!(_e.expirationTime>t)||e&&!Os());){var r=_e.callback;if(typeof r=="function"){_e.callback=null,ye=_e.priorityLevel;var o=r(_e.expirationTime<=t);t=R.unstable_now(),typeof o=="function"?_e.callback=o:_e===Qe(lt)&&Lo(lt),en(t)}else Lo(lt);_e=Qe(lt)}if(_e!==null)var l=!0;else{var n=Qe(Nt);n!==null&&on(tn,n.startTime-t),l=!1}return l}finally{_e=null,ye=a,ko=!1}}var Io=!1,wo=null,dr=-1,Es=5,qs=-1;function Os(){return!(R.unstable_now()-qs<Es)}function Jl(){if(wo!==null){var e=R.unstable_now();qs=e;var t=!0;try{t=wo(!0,e)}finally{t?sr():(Io=!1,wo=null)}}else Io=!1}var sr;typeof Ds=="function"?sr=function(){Ds(Jl)}:typeof MessageChannel<"u"?(Yl=new MessageChannel,Ts=Yl.port2,Yl.port1.onmessage=Jl,sr=function(){Ts.postMessage(null)}):sr=function(){Fs(Jl,0)};var Yl,Ts;function rn(e){wo=e,Io||(Io=!0,sr())}function on(e,t){dr=Fs(function(){e(R.unstable_now())},t)}R.unstable_IdlePriority=5;R.unstable_ImmediatePriority=1;R.unstable_LowPriority=4;R.unstable_NormalPriority=3;R.unstable_Profiling=null;R.unstable_UserBlockingPriority=2;R.unstable_cancelCallback=function(e){e.callback=null};R.unstable_continueExecution=function(){oa||ko||(oa=!0,rn(an))};R.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Es=0<e?Math.floor(1e3/e):5};R.unstable_getCurrentPriorityLevel=function(){return ye};R.unstable_getFirstCallbackNode=function(){return Qe(lt)};R.unstable_next=function(e){switch(ye){case 1:case 2:case 3:var t=3;break;default:t=ye}var a=ye;ye=t;try{return e()}finally{ye=a}};R.unstable_pauseExecution=function(){};R.unstable_requestPaint=function(){};R.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var a=ye;ye=e;try{return t()}finally{ye=a}};R.unstable_scheduleCallback=function(e,t,a){var r=R.unstable_now();switch(typeof a=="object"&&a!==null?(a=a.delay,a=typeof a=="number"&&0<a?r+a:r):a=r,e){case 1:var o=-1;break;case 2:o=250;break;case 5:o=1073741823;break;case 4:o=1e4;break;default:o=5e3}return o=a+o,e={id:Wc++,callback:t,priorityLevel:e,startTime:a,expirationTime:o,sortIndex:-1},a>r?(e.sortIndex=a,Zl(Nt,e),Qe(lt)===null&&e===Qe(Nt)&&(ur?(Bs(dr),dr=-1):ur=!0,on(tn,a-r))):(e.sortIndex=o,Zl(lt,e),oa||ko||(oa=!0,rn(an))),e};R.unstable_shouldYield=Os;R.unstable_wrapCallback=function(e){var t=ye;return function(){var a=ye;ye=t;try{return e.apply(this,arguments)}finally{ye=a}}}});var Hs=ra((ih,zs)=>{"use strict";zs.exports=Us()});var Gf=ra(He=>{"use strict";var Vc=gt(),Ue=Hs();function P(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,a=1;a<arguments.length;a++)t+="&args[]="+encodeURIComponent(arguments[a]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var Ru=new Set,Tr={};function xa(e,t){$a(e,t),$a(e+"Capture",t)}function $a(e,t){for(Tr[e]=t,e=0;e<t.length;e++)Ru.add(t[e])}var kt=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),An=Object.prototype.hasOwnProperty,Gc=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,js={},_s={};function $c(e){return An.call(_s,e)?!0:An.call(js,e)?!1:Gc.test(e)?_s[e]=!0:(js[e]=!0,!1)}function Rc(e,t,a,r){if(a!==null&&a.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return r?!1:a!==null?!a.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function Kc(e,t,a,r){if(t===null||typeof t>"u"||Rc(e,t,a,r))return!0;if(r)return!1;if(a!==null)switch(a.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function Ae(e,t,a,r,o,l,n){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=o,this.mustUseProperty=a,this.propertyName=e,this.type=t,this.sanitizeURL=l,this.removeEmptyString=n}var ve={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){ve[e]=new Ae(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];ve[t]=new Ae(t,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){ve[e]=new Ae(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){ve[e]=new Ae(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){ve[e]=new Ae(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){ve[e]=new Ae(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){ve[e]=new Ae(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){ve[e]=new Ae(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){ve[e]=new Ae(e,5,!1,e.toLowerCase(),null,!1,!1)});var wi=/[\-:]([a-z])/g;function Li(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(wi,Li);ve[t]=new Ae(t,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(wi,Li);ve[t]=new Ae(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(wi,Li);ve[t]=new Ae(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){ve[e]=new Ae(e,1,!1,e.toLowerCase(),null,!1,!1)});ve.xlinkHref=new Ae("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){ve[e]=new Ae(e,1,!1,e.toLowerCase(),null,!0,!0)});function ki(e,t,a,r){var o=ve.hasOwnProperty(t)?ve[t]:null;(o!==null?o.type!==0:r||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(Kc(t,a,o,r)&&(a=null),r||o===null?$c(t)&&(a===null?e.removeAttribute(t):e.setAttribute(t,""+a)):o.mustUseProperty?e[o.propertyName]=a===null?o.type===3?!1:"":a:(t=o.attributeName,r=o.attributeNamespace,a===null?e.removeAttribute(t):(o=o.type,a=o===3||o===4&&a===!0?"":""+a,r?e.setAttributeNS(r,t,a):e.setAttribute(t,a))))}var St=Vc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,bo=Symbol.for("react.element"),Aa=Symbol.for("react.portal"),Na=Symbol.for("react.fragment"),Ii=Symbol.for("react.strict_mode"),Nn=Symbol.for("react.profiler"),Ku=Symbol.for("react.provider"),Xu=Symbol.for("react.context"),bi=Symbol.for("react.forward_ref"),Mn=Symbol.for("react.suspense"),Dn=Symbol.for("react.suspense_list"),Ci=Symbol.for("react.memo"),Dt=Symbol.for("react.lazy");Symbol.for("react.scope");Symbol.for("react.debug_trace_mode");var Qu=Symbol.for("react.offscreen");Symbol.for("react.legacy_hidden");Symbol.for("react.cache");Symbol.for("react.tracing_marker");var Ws=Symbol.iterator;function fr(e){return e===null||typeof e!="object"?null:(e=Ws&&e[Ws]||e["@@iterator"],typeof e=="function"?e:null)}var re=Object.assign,ln;function yr(e){if(ln===void 0)try{throw Error()}catch(a){var t=a.stack.trim().match(/\n( *(at )?)/);ln=t&&t[1]||""}return`
`+ln+e}var nn=!1;function sn(e,t){if(!e||nn)return"";nn=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(p){var r=p}Reflect.construct(e,[],t)}else{try{t.call()}catch(p){r=p}e.call(t.prototype)}else{try{throw Error()}catch(p){r=p}e()}}catch(p){if(p&&r&&typeof p.stack=="string"){for(var o=p.stack.split(`
`),l=r.stack.split(`
`),n=o.length-1,s=l.length-1;1<=n&&0<=s&&o[n]!==l[s];)s--;for(;1<=n&&0<=s;n--,s--)if(o[n]!==l[s]){if(n!==1||s!==1)do if(n--,s--,0>s||o[n]!==l[s]){var u=`
`+o[n].replace(" at new "," at ");return e.displayName&&u.includes("<anonymous>")&&(u=u.replace("<anonymous>",e.displayName)),u}while(1<=n&&0<=s);break}}}finally{nn=!1,Error.prepareStackTrace=a}return(e=e?e.displayName||e.name:"")?yr(e):""}function Xc(e){switch(e.tag){case 5:return yr(e.type);case 16:return yr("Lazy");case 13:return yr("Suspense");case 19:return yr("SuspenseList");case 0:case 2:case 15:return e=sn(e.type,!1),e;case 11:return e=sn(e.type.render,!1),e;case 1:return e=sn(e.type,!0),e;default:return""}}function Tn(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case Na:return"Fragment";case Aa:return"Portal";case Nn:return"Profiler";case Ii:return"StrictMode";case Mn:return"Suspense";case Dn:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case Xu:return(e.displayName||"Context")+".Consumer";case Ku:return(e._context.displayName||"Context")+".Provider";case bi:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Ci:return t=e.displayName||null,t!==null?t:Tn(e.type)||"Memo";case Dt:t=e._payload,e=e._init;try{return Tn(e(t))}catch{}}return null}function Qc(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Tn(t);case 8:return t===Ii?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function Gt(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function Ju(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function Jc(e){var t=Ju(e)?"checked":"value",a=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=""+e[t];if(!e.hasOwnProperty(t)&&typeof a<"u"&&typeof a.get=="function"&&typeof a.set=="function"){var o=a.get,l=a.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return o.call(this)},set:function(n){r=""+n,l.call(this,n)}}),Object.defineProperty(e,t,{enumerable:a.enumerable}),{getValue:function(){return r},setValue:function(n){r=""+n},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function Co(e){e._valueTracker||(e._valueTracker=Jc(e))}function Yu(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var a=t.getValue(),r="";return e&&(r=Ju(e)?e.checked?"true":"false":e.value),e=r,e!==a?(t.setValue(e),!0):!1}function Zo(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function Fn(e,t){var a=t.checked;return re({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:a??e._wrapperState.initialChecked})}function Vs(e,t){var a=t.defaultValue==null?"":t.defaultValue,r=t.checked!=null?t.checked:t.defaultChecked;a=Gt(t.value!=null?t.value:a),e._wrapperState={initialChecked:r,initialValue:a,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function Zu(e,t){t=t.checked,t!=null&&ki(e,"checked",t,!1)}function Bn(e,t){Zu(e,t);var a=Gt(t.value),r=t.type;if(a!=null)r==="number"?(a===0&&e.value===""||e.value!=a)&&(e.value=""+a):e.value!==""+a&&(e.value=""+a);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?En(e,t.type,a):t.hasOwnProperty("defaultValue")&&En(e,t.type,Gt(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function Gs(e,t,a){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var r=t.type;if(!(r!=="submit"&&r!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,a||t===e.value||(e.value=t),e.defaultValue=t}a=e.name,a!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,a!==""&&(e.name=a)}function En(e,t,a){(t!=="number"||Zo(e.ownerDocument)!==e)&&(a==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+a&&(e.defaultValue=""+a))}var wr=Array.isArray;function Ha(e,t,a,r){if(e=e.options,t){t={};for(var o=0;o<a.length;o++)t["$"+a[o]]=!0;for(a=0;a<e.length;a++)o=t.hasOwnProperty("$"+e[a].value),e[a].selected!==o&&(e[a].selected=o),o&&r&&(e[a].defaultSelected=!0)}else{for(a=""+Gt(a),t=null,o=0;o<e.length;o++){if(e[o].value===a){e[o].selected=!0,r&&(e[o].defaultSelected=!0);return}t!==null||e[o].disabled||(t=e[o])}t!==null&&(t.selected=!0)}}function qn(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(P(91));return re({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function $s(e,t){var a=t.value;if(a==null){if(a=t.children,t=t.defaultValue,a!=null){if(t!=null)throw Error(P(92));if(wr(a)){if(1<a.length)throw Error(P(93));a=a[0]}t=a}t==null&&(t=""),a=t}e._wrapperState={initialValue:Gt(a)}}function ed(e,t){var a=Gt(t.value),r=Gt(t.defaultValue);a!=null&&(a=""+a,a!==e.value&&(e.value=a),t.defaultValue==null&&e.defaultValue!==a&&(e.defaultValue=a)),r!=null&&(e.defaultValue=""+r)}function Rs(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function td(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function On(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?td(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var So,ad=(function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,a,r,o){MSApp.execUnsafeLocalFunction(function(){return e(t,a,r,o)})}:e})(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(So=So||document.createElement("div"),So.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=So.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function Fr(e,t){if(t){var a=e.firstChild;if(a&&a===e.lastChild&&a.nodeType===3){a.nodeValue=t;return}}e.textContent=t}var Ir={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},Yc=["Webkit","ms","Moz","O"];Object.keys(Ir).forEach(function(e){Yc.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),Ir[t]=Ir[e]})});function rd(e,t,a){return t==null||typeof t=="boolean"||t===""?"":a||typeof t!="number"||t===0||Ir.hasOwnProperty(e)&&Ir[e]?(""+t).trim():t+"px"}function od(e,t){e=e.style;for(var a in t)if(t.hasOwnProperty(a)){var r=a.indexOf("--")===0,o=rd(a,t[a],r);a==="float"&&(a="cssFloat"),r?e.setProperty(a,o):e[a]=o}}var Zc=re({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function Un(e,t){if(t){if(Zc[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(P(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(P(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(P(61))}if(t.style!=null&&typeof t.style!="object")throw Error(P(62))}}function zn(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Hn=null;function Si(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var jn=null,ja=null,_a=null;function Ks(e){if(e=Jr(e)){if(typeof jn!="function")throw Error(P(280));var t=e.stateNode;t&&(t=Pl(t),jn(e.stateNode,e.type,t))}}function ld(e){ja?_a?_a.push(e):_a=[e]:ja=e}function nd(){if(ja){var e=ja,t=_a;if(_a=ja=null,Ks(e),t)for(e=0;e<t.length;e++)Ks(t[e])}}function id(e,t){return e(t)}function sd(){}var un=!1;function ud(e,t,a){if(un)return e(t,a);un=!0;try{return id(e,t,a)}finally{un=!1,(ja!==null||_a!==null)&&(sd(),nd())}}function Br(e,t){var a=e.stateNode;if(a===null)return null;var r=Pl(a);if(r===null)return null;a=r[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(a&&typeof a!="function")throw Error(P(231,t,typeof a));return a}var _n=!1;if(kt)try{Sa={},Object.defineProperty(Sa,"passive",{get:function(){_n=!0}}),window.addEventListener("test",Sa,Sa),window.removeEventListener("test",Sa,Sa)}catch{_n=!1}var Sa;function ep(e,t,a,r,o,l,n,s,u){var p=Array.prototype.slice.call(arguments,3);try{t.apply(a,p)}catch(v){this.onError(v)}}var br=!1,el=null,tl=!1,Wn=null,tp={onError:function(e){br=!0,el=e}};function ap(e,t,a,r,o,l,n,s,u){br=!1,el=null,ep.apply(tp,arguments)}function rp(e,t,a,r,o,l,n,s,u){if(ap.apply(this,arguments),br){if(br){var p=el;br=!1,el=null}else throw Error(P(198));tl||(tl=!0,Wn=p)}}function va(e){var t=e,a=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(a=t.return),e=t.return;while(e)}return t.tag===3?a:null}function dd(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function Xs(e){if(va(e)!==e)throw Error(P(188))}function op(e){var t=e.alternate;if(!t){if(t=va(e),t===null)throw Error(P(188));return t!==e?null:e}for(var a=e,r=t;;){var o=a.return;if(o===null)break;var l=o.alternate;if(l===null){if(r=o.return,r!==null){a=r;continue}break}if(o.child===l.child){for(l=o.child;l;){if(l===a)return Xs(o),e;if(l===r)return Xs(o),t;l=l.sibling}throw Error(P(188))}if(a.return!==r.return)a=o,r=l;else{for(var n=!1,s=o.child;s;){if(s===a){n=!0,a=o,r=l;break}if(s===r){n=!0,r=o,a=l;break}s=s.sibling}if(!n){for(s=l.child;s;){if(s===a){n=!0,a=l,r=o;break}if(s===r){n=!0,r=l,a=o;break}s=s.sibling}if(!n)throw Error(P(189))}}if(a.alternate!==r)throw Error(P(190))}if(a.tag!==3)throw Error(P(188));return a.stateNode.current===a?e:t}function fd(e){return e=op(e),e!==null?cd(e):null}function cd(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=cd(e);if(t!==null)return t;e=e.sibling}return null}var pd=Ue.unstable_scheduleCallback,Qs=Ue.unstable_cancelCallback,lp=Ue.unstable_shouldYield,np=Ue.unstable_requestPaint,le=Ue.unstable_now,ip=Ue.unstable_getCurrentPriorityLevel,Pi=Ue.unstable_ImmediatePriority,md=Ue.unstable_UserBlockingPriority,al=Ue.unstable_NormalPriority,sp=Ue.unstable_LowPriority,hd=Ue.unstable_IdlePriority,Il=null,ut=null;function up(e){if(ut&&typeof ut.onCommitFiberRoot=="function")try{ut.onCommitFiberRoot(Il,e,void 0,(e.current.flags&128)===128)}catch{}}var tt=Math.clz32?Math.clz32:cp,dp=Math.log,fp=Math.LN2;function cp(e){return e>>>=0,e===0?32:31-(dp(e)/fp|0)|0}var Po=64,Ao=4194304;function Lr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function rl(e,t){var a=e.pendingLanes;if(a===0)return 0;var r=0,o=e.suspendedLanes,l=e.pingedLanes,n=a&268435455;if(n!==0){var s=n&~o;s!==0?r=Lr(s):(l&=n,l!==0&&(r=Lr(l)))}else n=a&~o,n!==0?r=Lr(n):l!==0&&(r=Lr(l));if(r===0)return 0;if(t!==0&&t!==r&&(t&o)===0&&(o=r&-r,l=t&-t,o>=l||o===16&&(l&4194240)!==0))return t;if((r&4)!==0&&(r|=a&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)a=31-tt(t),o=1<<a,r|=e[a],t&=~o;return r}function pp(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function mp(e,t){for(var a=e.suspendedLanes,r=e.pingedLanes,o=e.expirationTimes,l=e.pendingLanes;0<l;){var n=31-tt(l),s=1<<n,u=o[n];u===-1?((s&a)===0||(s&r)!==0)&&(o[n]=pp(s,t)):u<=t&&(e.expiredLanes|=s),l&=~s}}function Vn(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function gd(){var e=Po;return Po<<=1,(Po&4194240)===0&&(Po=64),e}function dn(e){for(var t=[],a=0;31>a;a++)t.push(e);return t}function Xr(e,t,a){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-tt(t),e[t]=a}function hp(e,t){var a=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<a;){var o=31-tt(a),l=1<<o;t[o]=0,r[o]=-1,e[o]=-1,a&=~l}}function Ai(e,t){var a=e.entangledLanes|=t;for(e=e.entanglements;a;){var r=31-tt(a),o=1<<r;o&t|e[r]&t&&(e[r]|=t),a&=~o}}var G=0;function xd(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}var vd,Ni,yd,wd,Ld,Gn=!1,No=[],Ot=null,Ut=null,zt=null,Er=new Map,qr=new Map,Ft=[],gp="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function Js(e,t){switch(e){case"focusin":case"focusout":Ot=null;break;case"dragenter":case"dragleave":Ut=null;break;case"mouseover":case"mouseout":zt=null;break;case"pointerover":case"pointerout":Er.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":qr.delete(t.pointerId)}}function cr(e,t,a,r,o,l){return e===null||e.nativeEvent!==l?(e={blockedOn:t,domEventName:a,eventSystemFlags:r,nativeEvent:l,targetContainers:[o]},t!==null&&(t=Jr(t),t!==null&&Ni(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,o!==null&&t.indexOf(o)===-1&&t.push(o),e)}function xp(e,t,a,r,o){switch(t){case"focusin":return Ot=cr(Ot,e,t,a,r,o),!0;case"dragenter":return Ut=cr(Ut,e,t,a,r,o),!0;case"mouseover":return zt=cr(zt,e,t,a,r,o),!0;case"pointerover":var l=o.pointerId;return Er.set(l,cr(Er.get(l)||null,e,t,a,r,o)),!0;case"gotpointercapture":return l=o.pointerId,qr.set(l,cr(qr.get(l)||null,e,t,a,r,o)),!0}return!1}function kd(e){var t=ia(e.target);if(t!==null){var a=va(t);if(a!==null){if(t=a.tag,t===13){if(t=dd(a),t!==null){e.blockedOn=t,Ld(e.priority,function(){yd(a)});return}}else if(t===3&&a.stateNode.current.memoizedState.isDehydrated){e.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Wo(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var a=$n(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(a===null){a=e.nativeEvent;var r=new a.constructor(a.type,a);Hn=r,a.target.dispatchEvent(r),Hn=null}else return t=Jr(a),t!==null&&Ni(t),e.blockedOn=a,!1;t.shift()}return!0}function Ys(e,t,a){Wo(e)&&a.delete(t)}function vp(){Gn=!1,Ot!==null&&Wo(Ot)&&(Ot=null),Ut!==null&&Wo(Ut)&&(Ut=null),zt!==null&&Wo(zt)&&(zt=null),Er.forEach(Ys),qr.forEach(Ys)}function pr(e,t){e.blockedOn===t&&(e.blockedOn=null,Gn||(Gn=!0,Ue.unstable_scheduleCallback(Ue.unstable_NormalPriority,vp)))}function Or(e){function t(o){return pr(o,e)}if(0<No.length){pr(No[0],e);for(var a=1;a<No.length;a++){var r=No[a];r.blockedOn===e&&(r.blockedOn=null)}}for(Ot!==null&&pr(Ot,e),Ut!==null&&pr(Ut,e),zt!==null&&pr(zt,e),Er.forEach(t),qr.forEach(t),a=0;a<Ft.length;a++)r=Ft[a],r.blockedOn===e&&(r.blockedOn=null);for(;0<Ft.length&&(a=Ft[0],a.blockedOn===null);)kd(a),a.blockedOn===null&&Ft.shift()}var Wa=St.ReactCurrentBatchConfig,ol=!0;function yp(e,t,a,r){var o=G,l=Wa.transition;Wa.transition=null;try{G=1,Mi(e,t,a,r)}finally{G=o,Wa.transition=l}}function wp(e,t,a,r){var o=G,l=Wa.transition;Wa.transition=null;try{G=4,Mi(e,t,a,r)}finally{G=o,Wa.transition=l}}function Mi(e,t,a,r){if(ol){var o=$n(e,t,a,r);if(o===null)xn(e,t,r,ll,a),Js(e,r);else if(xp(o,e,t,a,r))r.stopPropagation();else if(Js(e,r),t&4&&-1<gp.indexOf(e)){for(;o!==null;){var l=Jr(o);if(l!==null&&vd(l),l=$n(e,t,a,r),l===null&&xn(e,t,r,ll,a),l===o)break;o=l}o!==null&&r.stopPropagation()}else xn(e,t,r,null,a)}}var ll=null;function $n(e,t,a,r){if(ll=null,e=Si(r),e=ia(e),e!==null)if(t=va(e),t===null)e=null;else if(a=t.tag,a===13){if(e=dd(t),e!==null)return e;e=null}else if(a===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return ll=e,null}function Id(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(ip()){case Pi:return 1;case md:return 4;case al:case sp:return 16;case hd:return 536870912;default:return 16}default:return 16}}var Et=null,Di=null,Vo=null;function bd(){if(Vo)return Vo;var e,t=Di,a=t.length,r,o="value"in Et?Et.value:Et.textContent,l=o.length;for(e=0;e<a&&t[e]===o[e];e++);var n=a-e;for(r=1;r<=n&&t[a-r]===o[l-r];r++);return Vo=o.slice(e,1<r?1-r:void 0)}function Go(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function Mo(){return!0}function Zs(){return!1}function ze(e){function t(a,r,o,l,n){this._reactName=a,this._targetInst=o,this.type=r,this.nativeEvent=l,this.target=n,this.currentTarget=null;for(var s in e)e.hasOwnProperty(s)&&(a=e[s],this[s]=a?a(l):l[s]);return this.isDefaultPrevented=(l.defaultPrevented!=null?l.defaultPrevented:l.returnValue===!1)?Mo:Zs,this.isPropagationStopped=Zs,this}return re(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=Mo)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=Mo)},persist:function(){},isPersistent:Mo}),t}var Za={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Ti=ze(Za),Qr=re({},Za,{view:0,detail:0}),Lp=ze(Qr),fn,cn,mr,bl=re({},Qr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Fi,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==mr&&(mr&&e.type==="mousemove"?(fn=e.screenX-mr.screenX,cn=e.screenY-mr.screenY):cn=fn=0,mr=e),fn)},movementY:function(e){return"movementY"in e?e.movementY:cn}}),eu=ze(bl),kp=re({},bl,{dataTransfer:0}),Ip=ze(kp),bp=re({},Qr,{relatedTarget:0}),pn=ze(bp),Cp=re({},Za,{animationName:0,elapsedTime:0,pseudoElement:0}),Sp=ze(Cp),Pp=re({},Za,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Ap=ze(Pp),Np=re({},Za,{data:0}),tu=ze(Np),Mp={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Dp={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Tp={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Fp(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Tp[e])?!!t[e]:!1}function Fi(){return Fp}var Bp=re({},Qr,{key:function(e){if(e.key){var t=Mp[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Go(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Dp[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Fi,charCode:function(e){return e.type==="keypress"?Go(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Go(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Ep=ze(Bp),qp=re({},bl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),au=ze(qp),Op=re({},Qr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Fi}),Up=ze(Op),zp=re({},Za,{propertyName:0,elapsedTime:0,pseudoElement:0}),Hp=ze(zp),jp=re({},bl,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),_p=ze(jp),Wp=[9,13,27,32],Bi=kt&&"CompositionEvent"in window,Cr=null;kt&&"documentMode"in document&&(Cr=document.documentMode);var Vp=kt&&"TextEvent"in window&&!Cr,Cd=kt&&(!Bi||Cr&&8<Cr&&11>=Cr),ru=" ",ou=!1;function Sd(e,t){switch(e){case"keyup":return Wp.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Pd(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var Ma=!1;function Gp(e,t){switch(e){case"compositionend":return Pd(t);case"keypress":return t.which!==32?null:(ou=!0,ru);case"textInput":return e=t.data,e===ru&&ou?null:e;default:return null}}function $p(e,t){if(Ma)return e==="compositionend"||!Bi&&Sd(e,t)?(e=bd(),Vo=Di=Et=null,Ma=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return Cd&&t.locale!=="ko"?null:t.data;default:return null}}var Rp={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function lu(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!Rp[e.type]:t==="textarea"}function Ad(e,t,a,r){ld(r),t=nl(t,"onChange"),0<t.length&&(a=new Ti("onChange","change",null,a,r),e.push({event:a,listeners:t}))}var Sr=null,Ur=null;function Kp(e){zd(e,0)}function Cl(e){var t=Fa(e);if(Yu(t))return e}function Xp(e,t){if(e==="change")return t}var Nd=!1;kt&&(kt?(To="oninput"in document,To||(mn=document.createElement("div"),mn.setAttribute("oninput","return;"),To=typeof mn.oninput=="function"),Do=To):Do=!1,Nd=Do&&(!document.documentMode||9<document.documentMode));var Do,To,mn;function nu(){Sr&&(Sr.detachEvent("onpropertychange",Md),Ur=Sr=null)}function Md(e){if(e.propertyName==="value"&&Cl(Ur)){var t=[];Ad(t,Ur,e,Si(e)),ud(Kp,t)}}function Qp(e,t,a){e==="focusin"?(nu(),Sr=t,Ur=a,Sr.attachEvent("onpropertychange",Md)):e==="focusout"&&nu()}function Jp(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Cl(Ur)}function Yp(e,t){if(e==="click")return Cl(t)}function Zp(e,t){if(e==="input"||e==="change")return Cl(t)}function em(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var rt=typeof Object.is=="function"?Object.is:em;function zr(e,t){if(rt(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var a=Object.keys(e),r=Object.keys(t);if(a.length!==r.length)return!1;for(r=0;r<a.length;r++){var o=a[r];if(!An.call(t,o)||!rt(e[o],t[o]))return!1}return!0}function iu(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function su(e,t){var a=iu(e);e=0;for(var r;a;){if(a.nodeType===3){if(r=e+a.textContent.length,e<=t&&r>=t)return{node:a,offset:t-e};e=r}e:{for(;a;){if(a.nextSibling){a=a.nextSibling;break e}a=a.parentNode}a=void 0}a=iu(a)}}function Dd(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Dd(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Td(){for(var e=window,t=Zo();t instanceof e.HTMLIFrameElement;){try{var a=typeof t.contentWindow.location.href=="string"}catch{a=!1}if(a)e=t.contentWindow;else break;t=Zo(e.document)}return t}function Ei(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function tm(e){var t=Td(),a=e.focusedElem,r=e.selectionRange;if(t!==a&&a&&a.ownerDocument&&Dd(a.ownerDocument.documentElement,a)){if(r!==null&&Ei(a)){if(t=r.start,e=r.end,e===void 0&&(e=t),"selectionStart"in a)a.selectionStart=t,a.selectionEnd=Math.min(e,a.value.length);else if(e=(t=a.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var o=a.textContent.length,l=Math.min(r.start,o);r=r.end===void 0?l:Math.min(r.end,o),!e.extend&&l>r&&(o=r,r=l,l=o),o=su(a,l);var n=su(a,r);o&&n&&(e.rangeCount!==1||e.anchorNode!==o.node||e.anchorOffset!==o.offset||e.focusNode!==n.node||e.focusOffset!==n.offset)&&(t=t.createRange(),t.setStart(o.node,o.offset),e.removeAllRanges(),l>r?(e.addRange(t),e.extend(n.node,n.offset)):(t.setEnd(n.node,n.offset),e.addRange(t)))}}for(t=[],e=a;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof a.focus=="function"&&a.focus(),a=0;a<t.length;a++)e=t[a],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var am=kt&&"documentMode"in document&&11>=document.documentMode,Da=null,Rn=null,Pr=null,Kn=!1;function uu(e,t,a){var r=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;Kn||Da==null||Da!==Zo(r)||(r=Da,"selectionStart"in r&&Ei(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Pr&&zr(Pr,r)||(Pr=r,r=nl(Rn,"onSelect"),0<r.length&&(t=new Ti("onSelect","select",null,t,a),e.push({event:t,listeners:r}),t.target=Da)))}function Fo(e,t){var a={};return a[e.toLowerCase()]=t.toLowerCase(),a["Webkit"+e]="webkit"+t,a["Moz"+e]="moz"+t,a}var Ta={animationend:Fo("Animation","AnimationEnd"),animationiteration:Fo("Animation","AnimationIteration"),animationstart:Fo("Animation","AnimationStart"),transitionend:Fo("Transition","TransitionEnd")},hn={},Fd={};kt&&(Fd=document.createElement("div").style,"AnimationEvent"in window||(delete Ta.animationend.animation,delete Ta.animationiteration.animation,delete Ta.animationstart.animation),"TransitionEvent"in window||delete Ta.transitionend.transition);function Sl(e){if(hn[e])return hn[e];if(!Ta[e])return e;var t=Ta[e],a;for(a in t)if(t.hasOwnProperty(a)&&a in Fd)return hn[e]=t[a];return e}var Bd=Sl("animationend"),Ed=Sl("animationiteration"),qd=Sl("animationstart"),Od=Sl("transitionend"),Ud=new Map,du="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Rt(e,t){Ud.set(e,t),xa(t,[e])}for(Bo=0;Bo<du.length;Bo++)Eo=du[Bo],fu=Eo.toLowerCase(),cu=Eo[0].toUpperCase()+Eo.slice(1),Rt(fu,"on"+cu);var Eo,fu,cu,Bo;Rt(Bd,"onAnimationEnd");Rt(Ed,"onAnimationIteration");Rt(qd,"onAnimationStart");Rt("dblclick","onDoubleClick");Rt("focusin","onFocus");Rt("focusout","onBlur");Rt(Od,"onTransitionEnd");$a("onMouseEnter",["mouseout","mouseover"]);$a("onMouseLeave",["mouseout","mouseover"]);$a("onPointerEnter",["pointerout","pointerover"]);$a("onPointerLeave",["pointerout","pointerover"]);xa("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));xa("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));xa("onBeforeInput",["compositionend","keypress","textInput","paste"]);xa("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));xa("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));xa("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var kr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),rm=new Set("cancel close invalid load scroll toggle".split(" ").concat(kr));function pu(e,t,a){var r=e.type||"unknown-event";e.currentTarget=a,rp(r,t,void 0,e),e.currentTarget=null}function zd(e,t){t=(t&4)!==0;for(var a=0;a<e.length;a++){var r=e[a],o=r.event;r=r.listeners;e:{var l=void 0;if(t)for(var n=r.length-1;0<=n;n--){var s=r[n],u=s.instance,p=s.currentTarget;if(s=s.listener,u!==l&&o.isPropagationStopped())break e;pu(o,s,p),l=u}else for(n=0;n<r.length;n++){if(s=r[n],u=s.instance,p=s.currentTarget,s=s.listener,u!==l&&o.isPropagationStopped())break e;pu(o,s,p),l=u}}}if(tl)throw e=Wn,tl=!1,Wn=null,e}function J(e,t){var a=t[Zn];a===void 0&&(a=t[Zn]=new Set);var r=e+"__bubble";a.has(r)||(Hd(t,e,2,!1),a.add(r))}function gn(e,t,a){var r=0;t&&(r|=4),Hd(a,e,r,t)}var qo="_reactListening"+Math.random().toString(36).slice(2);function Hr(e){if(!e[qo]){e[qo]=!0,Ru.forEach(function(a){a!=="selectionchange"&&(rm.has(a)||gn(a,!1,e),gn(a,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[qo]||(t[qo]=!0,gn("selectionchange",!1,t))}}function Hd(e,t,a,r){switch(Id(t)){case 1:var o=yp;break;case 4:o=wp;break;default:o=Mi}a=o.bind(null,t,a,e),o=void 0,!_n||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(o=!0),r?o!==void 0?e.addEventListener(t,a,{capture:!0,passive:o}):e.addEventListener(t,a,!0):o!==void 0?e.addEventListener(t,a,{passive:o}):e.addEventListener(t,a,!1)}function xn(e,t,a,r,o){var l=r;if((t&1)===0&&(t&2)===0&&r!==null)e:for(;;){if(r===null)return;var n=r.tag;if(n===3||n===4){var s=r.stateNode.containerInfo;if(s===o||s.nodeType===8&&s.parentNode===o)break;if(n===4)for(n=r.return;n!==null;){var u=n.tag;if((u===3||u===4)&&(u=n.stateNode.containerInfo,u===o||u.nodeType===8&&u.parentNode===o))return;n=n.return}for(;s!==null;){if(n=ia(s),n===null)return;if(u=n.tag,u===5||u===6){r=l=n;continue e}s=s.parentNode}}r=r.return}ud(function(){var p=l,v=Si(a),g=[];e:{var x=Ud.get(e);if(x!==void 0){var L=Ti,C=e;switch(e){case"keypress":if(Go(a)===0)break e;case"keydown":case"keyup":L=Ep;break;case"focusin":C="focus",L=pn;break;case"focusout":C="blur",L=pn;break;case"beforeblur":case"afterblur":L=pn;break;case"click":if(a.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":L=eu;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":L=Ip;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":L=Up;break;case Bd:case Ed:case qd:L=Sp;break;case Od:L=Hp;break;case"scroll":L=Lp;break;case"wheel":L=_p;break;case"copy":case"cut":case"paste":L=Ap;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":L=au}var A=(t&4)!==0,E=!A&&e==="scroll",m=A?x!==null?x+"Capture":null:x;A=[];for(var c=p,h;c!==null;){h=c;var w=h.stateNode;if(h.tag===5&&w!==null&&(h=w,m!==null&&(w=Br(c,m),w!=null&&A.push(jr(c,w,h)))),E)break;c=c.return}0<A.length&&(x=new L(x,C,null,a,v),g.push({event:x,listeners:A}))}}if((t&7)===0){e:{if(x=e==="mouseover"||e==="pointerover",L=e==="mouseout"||e==="pointerout",x&&a!==Hn&&(C=a.relatedTarget||a.fromElement)&&(ia(C)||C[It]))break e;if((L||x)&&(x=v.window===v?v:(x=v.ownerDocument)?x.defaultView||x.parentWindow:window,L?(C=a.relatedTarget||a.toElement,L=p,C=C?ia(C):null,C!==null&&(E=va(C),C!==E||C.tag!==5&&C.tag!==6)&&(C=null)):(L=null,C=p),L!==C)){if(A=eu,w="onMouseLeave",m="onMouseEnter",c="mouse",(e==="pointerout"||e==="pointerover")&&(A=au,w="onPointerLeave",m="onPointerEnter",c="pointer"),E=L==null?x:Fa(L),h=C==null?x:Fa(C),x=new A(w,c+"leave",L,a,v),x.target=E,x.relatedTarget=h,w=null,ia(v)===p&&(A=new A(m,c+"enter",C,a,v),A.target=h,A.relatedTarget=E,w=A),E=w,L&&C)t:{for(A=L,m=C,c=0,h=A;h;h=Pa(h))c++;for(h=0,w=m;w;w=Pa(w))h++;for(;0<c-h;)A=Pa(A),c--;for(;0<h-c;)m=Pa(m),h--;for(;c--;){if(A===m||m!==null&&A===m.alternate)break t;A=Pa(A),m=Pa(m)}A=null}else A=null;L!==null&&mu(g,x,L,A,!1),C!==null&&E!==null&&mu(g,E,C,A,!0)}}e:{if(x=p?Fa(p):window,L=x.nodeName&&x.nodeName.toLowerCase(),L==="select"||L==="input"&&x.type==="file")var N=Xp;else if(lu(x))if(Nd)N=Zp;else{N=Jp;var S=Qp}else(L=x.nodeName)&&L.toLowerCase()==="input"&&(x.type==="checkbox"||x.type==="radio")&&(N=Yp);if(N&&(N=N(e,p))){Ad(g,N,a,v);break e}S&&S(e,x,p),e==="focusout"&&(S=x._wrapperState)&&S.controlled&&x.type==="number"&&En(x,"number",x.value)}switch(S=p?Fa(p):window,e){case"focusin":(lu(S)||S.contentEditable==="true")&&(Da=S,Rn=p,Pr=null);break;case"focusout":Pr=Rn=Da=null;break;case"mousedown":Kn=!0;break;case"contextmenu":case"mouseup":case"dragend":Kn=!1,uu(g,a,v);break;case"selectionchange":if(am)break;case"keydown":case"keyup":uu(g,a,v)}var M;if(Bi)e:{switch(e){case"compositionstart":var T="onCompositionStart";break e;case"compositionend":T="onCompositionEnd";break e;case"compositionupdate":T="onCompositionUpdate";break e}T=void 0}else Ma?Sd(e,a)&&(T="onCompositionEnd"):e==="keydown"&&a.keyCode===229&&(T="onCompositionStart");T&&(Cd&&a.locale!=="ko"&&(Ma||T!=="onCompositionStart"?T==="onCompositionEnd"&&Ma&&(M=bd()):(Et=v,Di="value"in Et?Et.value:Et.textContent,Ma=!0)),S=nl(p,T),0<S.length&&(T=new tu(T,e,null,a,v),g.push({event:T,listeners:S}),M?T.data=M:(M=Pd(a),M!==null&&(T.data=M)))),(M=Vp?Gp(e,a):$p(e,a))&&(p=nl(p,"onBeforeInput"),0<p.length&&(v=new tu("onBeforeInput","beforeinput",null,a,v),g.push({event:v,listeners:p}),v.data=M))}zd(g,t)})}function jr(e,t,a){return{instance:e,listener:t,currentTarget:a}}function nl(e,t){for(var a=t+"Capture",r=[];e!==null;){var o=e,l=o.stateNode;o.tag===5&&l!==null&&(o=l,l=Br(e,a),l!=null&&r.unshift(jr(e,l,o)),l=Br(e,t),l!=null&&r.push(jr(e,l,o))),e=e.return}return r}function Pa(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function mu(e,t,a,r,o){for(var l=t._reactName,n=[];a!==null&&a!==r;){var s=a,u=s.alternate,p=s.stateNode;if(u!==null&&u===r)break;s.tag===5&&p!==null&&(s=p,o?(u=Br(a,l),u!=null&&n.unshift(jr(a,u,s))):o||(u=Br(a,l),u!=null&&n.push(jr(a,u,s)))),a=a.return}n.length!==0&&e.push({event:t,listeners:n})}var om=/\r\n?/g,lm=/\u0000|\uFFFD/g;function hu(e){return(typeof e=="string"?e:""+e).replace(om,`
`).replace(lm,"")}function Oo(e,t,a){if(t=hu(t),hu(e)!==t&&a)throw Error(P(425))}function il(){}var Xn=null,Qn=null;function Jn(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Yn=typeof setTimeout=="function"?setTimeout:void 0,nm=typeof clearTimeout=="function"?clearTimeout:void 0,gu=typeof Promise=="function"?Promise:void 0,im=typeof queueMicrotask=="function"?queueMicrotask:typeof gu<"u"?function(e){return gu.resolve(null).then(e).catch(sm)}:Yn;function sm(e){setTimeout(function(){throw e})}function vn(e,t){var a=t,r=0;do{var o=a.nextSibling;if(e.removeChild(a),o&&o.nodeType===8)if(a=o.data,a==="/$"){if(r===0){e.removeChild(o),Or(t);return}r--}else a!=="$"&&a!=="$?"&&a!=="$!"||r++;a=o}while(a);Or(t)}function Ht(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function xu(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var a=e.data;if(a==="$"||a==="$!"||a==="$?"){if(t===0)return e;t--}else a==="/$"&&t++}e=e.previousSibling}return null}var er=Math.random().toString(36).slice(2),st="__reactFiber$"+er,_r="__reactProps$"+er,It="__reactContainer$"+er,Zn="__reactEvents$"+er,um="__reactListeners$"+er,dm="__reactHandles$"+er;function ia(e){var t=e[st];if(t)return t;for(var a=e.parentNode;a;){if(t=a[It]||a[st]){if(a=t.alternate,t.child!==null||a!==null&&a.child!==null)for(e=xu(e);e!==null;){if(a=e[st])return a;e=xu(e)}return t}e=a,a=e.parentNode}return null}function Jr(e){return e=e[st]||e[It],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function Fa(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(P(33))}function Pl(e){return e[_r]||null}var ei=[],Ba=-1;function Kt(e){return{current:e}}function Y(e){0>Ba||(e.current=ei[Ba],ei[Ba]=null,Ba--)}function K(e,t){Ba++,ei[Ba]=e.current,e.current=t}var $t={},Ie=Kt($t),Te=Kt(!1),ca=$t;function Ra(e,t){var a=e.type.contextTypes;if(!a)return $t;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var o={},l;for(l in a)o[l]=t[l];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=o),o}function Fe(e){return e=e.childContextTypes,e!=null}function sl(){Y(Te),Y(Ie)}function vu(e,t,a){if(Ie.current!==$t)throw Error(P(168));K(Ie,t),K(Te,a)}function jd(e,t,a){var r=e.stateNode;if(t=t.childContextTypes,typeof r.getChildContext!="function")return a;r=r.getChildContext();for(var o in r)if(!(o in t))throw Error(P(108,Qc(e)||"Unknown",o));return re({},a,r)}function ul(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||$t,ca=Ie.current,K(Ie,e),K(Te,Te.current),!0}function yu(e,t,a){var r=e.stateNode;if(!r)throw Error(P(169));a?(e=jd(e,t,ca),r.__reactInternalMemoizedMergedChildContext=e,Y(Te),Y(Ie),K(Ie,e)):Y(Te),K(Te,a)}var vt=null,Al=!1,yn=!1;function _d(e){vt===null?vt=[e]:vt.push(e)}function fm(e){Al=!0,_d(e)}function Xt(){if(!yn&&vt!==null){yn=!0;var e=0,t=G;try{var a=vt;for(G=1;e<a.length;e++){var r=a[e];do r=r(!0);while(r!==null)}vt=null,Al=!1}catch(o){throw vt!==null&&(vt=vt.slice(e+1)),pd(Pi,Xt),o}finally{G=t,yn=!1}}return null}var Ea=[],qa=0,dl=null,fl=0,We=[],Ve=0,pa=null,yt=1,wt="";function la(e,t){Ea[qa++]=fl,Ea[qa++]=dl,dl=e,fl=t}function Wd(e,t,a){We[Ve++]=yt,We[Ve++]=wt,We[Ve++]=pa,pa=e;var r=yt;e=wt;var o=32-tt(r)-1;r&=~(1<<o),a+=1;var l=32-tt(t)+o;if(30<l){var n=o-o%5;l=(r&(1<<n)-1).toString(32),r>>=n,o-=n,yt=1<<32-tt(t)+o|a<<o|r,wt=l+e}else yt=1<<l|a<<o|r,wt=e}function qi(e){e.return!==null&&(la(e,1),Wd(e,1,0))}function Oi(e){for(;e===dl;)dl=Ea[--qa],Ea[qa]=null,fl=Ea[--qa],Ea[qa]=null;for(;e===pa;)pa=We[--Ve],We[Ve]=null,wt=We[--Ve],We[Ve]=null,yt=We[--Ve],We[Ve]=null}var Oe=null,qe=null,Z=!1,et=null;function Vd(e,t){var a=Ge(5,null,null,0);a.elementType="DELETED",a.stateNode=t,a.return=e,t=e.deletions,t===null?(e.deletions=[a],e.flags|=16):t.push(a)}function wu(e,t){switch(e.tag){case 5:var a=e.type;return t=t.nodeType!==1||a.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,Oe=e,qe=Ht(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,Oe=e,qe=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(a=pa!==null?{id:yt,overflow:wt}:null,e.memoizedState={dehydrated:t,treeContext:a,retryLane:1073741824},a=Ge(18,null,null,0),a.stateNode=t,a.return=e,e.child=a,Oe=e,qe=null,!0):!1;default:return!1}}function ti(e){return(e.mode&1)!==0&&(e.flags&128)===0}function ai(e){if(Z){var t=qe;if(t){var a=t;if(!wu(e,t)){if(ti(e))throw Error(P(418));t=Ht(a.nextSibling);var r=Oe;t&&wu(e,t)?Vd(r,a):(e.flags=e.flags&-4097|2,Z=!1,Oe=e)}}else{if(ti(e))throw Error(P(418));e.flags=e.flags&-4097|2,Z=!1,Oe=e}}}function Lu(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Oe=e}function Uo(e){if(e!==Oe)return!1;if(!Z)return Lu(e),Z=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!Jn(e.type,e.memoizedProps)),t&&(t=qe)){if(ti(e))throw Gd(),Error(P(418));for(;t;)Vd(e,t),t=Ht(t.nextSibling)}if(Lu(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(P(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var a=e.data;if(a==="/$"){if(t===0){qe=Ht(e.nextSibling);break e}t--}else a!=="$"&&a!=="$!"&&a!=="$?"||t++}e=e.nextSibling}qe=null}}else qe=Oe?Ht(e.stateNode.nextSibling):null;return!0}function Gd(){for(var e=qe;e;)e=Ht(e.nextSibling)}function Ka(){qe=Oe=null,Z=!1}function Ui(e){et===null?et=[e]:et.push(e)}var cm=St.ReactCurrentBatchConfig;function hr(e,t,a){if(e=a.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(a._owner){if(a=a._owner,a){if(a.tag!==1)throw Error(P(309));var r=a.stateNode}if(!r)throw Error(P(147,e));var o=r,l=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===l?t.ref:(t=function(n){var s=o.refs;n===null?delete s[l]:s[l]=n},t._stringRef=l,t)}if(typeof e!="string")throw Error(P(284));if(!a._owner)throw Error(P(290,e))}return e}function zo(e,t){throw e=Object.prototype.toString.call(t),Error(P(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function ku(e){var t=e._init;return t(e._payload)}function $d(e){function t(m,c){if(e){var h=m.deletions;h===null?(m.deletions=[c],m.flags|=16):h.push(c)}}function a(m,c){if(!e)return null;for(;c!==null;)t(m,c),c=c.sibling;return null}function r(m,c){for(m=new Map;c!==null;)c.key!==null?m.set(c.key,c):m.set(c.index,c),c=c.sibling;return m}function o(m,c){return m=Vt(m,c),m.index=0,m.sibling=null,m}function l(m,c,h){return m.index=h,e?(h=m.alternate,h!==null?(h=h.index,h<c?(m.flags|=2,c):h):(m.flags|=2,c)):(m.flags|=1048576,c)}function n(m){return e&&m.alternate===null&&(m.flags|=2),m}function s(m,c,h,w){return c===null||c.tag!==6?(c=Sn(h,m.mode,w),c.return=m,c):(c=o(c,h),c.return=m,c)}function u(m,c,h,w){var N=h.type;return N===Na?v(m,c,h.props.children,w,h.key):c!==null&&(c.elementType===N||typeof N=="object"&&N!==null&&N.$$typeof===Dt&&ku(N)===c.type)?(w=o(c,h.props),w.ref=hr(m,c,h),w.return=m,w):(w=Yo(h.type,h.key,h.props,null,m.mode,w),w.ref=hr(m,c,h),w.return=m,w)}function p(m,c,h,w){return c===null||c.tag!==4||c.stateNode.containerInfo!==h.containerInfo||c.stateNode.implementation!==h.implementation?(c=Pn(h,m.mode,w),c.return=m,c):(c=o(c,h.children||[]),c.return=m,c)}function v(m,c,h,w,N){return c===null||c.tag!==7?(c=fa(h,m.mode,w,N),c.return=m,c):(c=o(c,h),c.return=m,c)}function g(m,c,h){if(typeof c=="string"&&c!==""||typeof c=="number")return c=Sn(""+c,m.mode,h),c.return=m,c;if(typeof c=="object"&&c!==null){switch(c.$$typeof){case bo:return h=Yo(c.type,c.key,c.props,null,m.mode,h),h.ref=hr(m,null,c),h.return=m,h;case Aa:return c=Pn(c,m.mode,h),c.return=m,c;case Dt:var w=c._init;return g(m,w(c._payload),h)}if(wr(c)||fr(c))return c=fa(c,m.mode,h,null),c.return=m,c;zo(m,c)}return null}function x(m,c,h,w){var N=c!==null?c.key:null;if(typeof h=="string"&&h!==""||typeof h=="number")return N!==null?null:s(m,c,""+h,w);if(typeof h=="object"&&h!==null){switch(h.$$typeof){case bo:return h.key===N?u(m,c,h,w):null;case Aa:return h.key===N?p(m,c,h,w):null;case Dt:return N=h._init,x(m,c,N(h._payload),w)}if(wr(h)||fr(h))return N!==null?null:v(m,c,h,w,null);zo(m,h)}return null}function L(m,c,h,w,N){if(typeof w=="string"&&w!==""||typeof w=="number")return m=m.get(h)||null,s(c,m,""+w,N);if(typeof w=="object"&&w!==null){switch(w.$$typeof){case bo:return m=m.get(w.key===null?h:w.key)||null,u(c,m,w,N);case Aa:return m=m.get(w.key===null?h:w.key)||null,p(c,m,w,N);case Dt:var S=w._init;return L(m,c,h,S(w._payload),N)}if(wr(w)||fr(w))return m=m.get(h)||null,v(c,m,w,N,null);zo(c,w)}return null}function C(m,c,h,w){for(var N=null,S=null,M=c,T=c=0,O=null;M!==null&&T<h.length;T++){M.index>T?(O=M,M=null):O=M.sibling;var B=x(m,M,h[T],w);if(B===null){M===null&&(M=O);break}e&&M&&B.alternate===null&&t(m,M),c=l(B,c,T),S===null?N=B:S.sibling=B,S=B,M=O}if(T===h.length)return a(m,M),Z&&la(m,T),N;if(M===null){for(;T<h.length;T++)M=g(m,h[T],w),M!==null&&(c=l(M,c,T),S===null?N=M:S.sibling=M,S=M);return Z&&la(m,T),N}for(M=r(m,M);T<h.length;T++)O=L(M,m,T,h[T],w),O!==null&&(e&&O.alternate!==null&&M.delete(O.key===null?T:O.key),c=l(O,c,T),S===null?N=O:S.sibling=O,S=O);return e&&M.forEach(function(pe){return t(m,pe)}),Z&&la(m,T),N}function A(m,c,h,w){var N=fr(h);if(typeof N!="function")throw Error(P(150));if(h=N.call(h),h==null)throw Error(P(151));for(var S=N=null,M=c,T=c=0,O=null,B=h.next();M!==null&&!B.done;T++,B=h.next()){M.index>T?(O=M,M=null):O=M.sibling;var pe=x(m,M,B.value,w);if(pe===null){M===null&&(M=O);break}e&&M&&pe.alternate===null&&t(m,M),c=l(pe,c,T),S===null?N=pe:S.sibling=pe,S=pe,M=O}if(B.done)return a(m,M),Z&&la(m,T),N;if(M===null){for(;!B.done;T++,B=h.next())B=g(m,B.value,w),B!==null&&(c=l(B,c,T),S===null?N=B:S.sibling=B,S=B);return Z&&la(m,T),N}for(M=r(m,M);!B.done;T++,B=h.next())B=L(M,m,T,B.value,w),B!==null&&(e&&B.alternate!==null&&M.delete(B.key===null?T:B.key),c=l(B,c,T),S===null?N=B:S.sibling=B,S=B);return e&&M.forEach(function(H){return t(m,H)}),Z&&la(m,T),N}function E(m,c,h,w){if(typeof h=="object"&&h!==null&&h.type===Na&&h.key===null&&(h=h.props.children),typeof h=="object"&&h!==null){switch(h.$$typeof){case bo:e:{for(var N=h.key,S=c;S!==null;){if(S.key===N){if(N=h.type,N===Na){if(S.tag===7){a(m,S.sibling),c=o(S,h.props.children),c.return=m,m=c;break e}}else if(S.elementType===N||typeof N=="object"&&N!==null&&N.$$typeof===Dt&&ku(N)===S.type){a(m,S.sibling),c=o(S,h.props),c.ref=hr(m,S,h),c.return=m,m=c;break e}a(m,S);break}else t(m,S);S=S.sibling}h.type===Na?(c=fa(h.props.children,m.mode,w,h.key),c.return=m,m=c):(w=Yo(h.type,h.key,h.props,null,m.mode,w),w.ref=hr(m,c,h),w.return=m,m=w)}return n(m);case Aa:e:{for(S=h.key;c!==null;){if(c.key===S)if(c.tag===4&&c.stateNode.containerInfo===h.containerInfo&&c.stateNode.implementation===h.implementation){a(m,c.sibling),c=o(c,h.children||[]),c.return=m,m=c;break e}else{a(m,c);break}else t(m,c);c=c.sibling}c=Pn(h,m.mode,w),c.return=m,m=c}return n(m);case Dt:return S=h._init,E(m,c,S(h._payload),w)}if(wr(h))return C(m,c,h,w);if(fr(h))return A(m,c,h,w);zo(m,h)}return typeof h=="string"&&h!==""||typeof h=="number"?(h=""+h,c!==null&&c.tag===6?(a(m,c.sibling),c=o(c,h),c.return=m,m=c):(a(m,c),c=Sn(h,m.mode,w),c.return=m,m=c),n(m)):a(m,c)}return E}var Xa=$d(!0),Rd=$d(!1),cl=Kt(null),pl=null,Oa=null,zi=null;function Hi(){zi=Oa=pl=null}function ji(e){var t=cl.current;Y(cl),e._currentValue=t}function ri(e,t,a){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,r!==null&&(r.childLanes|=t)):r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t),e===a)break;e=e.return}}function Va(e,t){pl=e,zi=Oa=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(De=!0),e.firstContext=null)}function Re(e){var t=e._currentValue;if(zi!==e)if(e={context:e,memoizedValue:t,next:null},Oa===null){if(pl===null)throw Error(P(308));Oa=e,pl.dependencies={lanes:0,firstContext:e}}else Oa=Oa.next=e;return t}var sa=null;function _i(e){sa===null?sa=[e]:sa.push(e)}function Kd(e,t,a,r){var o=t.interleaved;return o===null?(a.next=a,_i(t)):(a.next=o.next,o.next=a),t.interleaved=a,bt(e,r)}function bt(e,t){e.lanes|=t;var a=e.alternate;for(a!==null&&(a.lanes|=t),a=e,e=e.return;e!==null;)e.childLanes|=t,a=e.alternate,a!==null&&(a.childLanes|=t),a=e,e=e.return;return a.tag===3?a.stateNode:null}var Tt=!1;function Wi(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Xd(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Lt(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function jt(e,t,a){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(_&2)!==0){var o=r.pending;return o===null?t.next=t:(t.next=o.next,o.next=t),r.pending=t,bt(e,a)}return o=r.interleaved,o===null?(t.next=t,_i(r)):(t.next=o.next,o.next=t),r.interleaved=t,bt(e,a)}function $o(e,t,a){if(t=t.updateQueue,t!==null&&(t=t.shared,(a&4194240)!==0)){var r=t.lanes;r&=e.pendingLanes,a|=r,t.lanes=a,Ai(e,a)}}function Iu(e,t){var a=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,a===r)){var o=null,l=null;if(a=a.firstBaseUpdate,a!==null){do{var n={eventTime:a.eventTime,lane:a.lane,tag:a.tag,payload:a.payload,callback:a.callback,next:null};l===null?o=l=n:l=l.next=n,a=a.next}while(a!==null);l===null?o=l=t:l=l.next=t}else o=l=t;a={baseState:r.baseState,firstBaseUpdate:o,lastBaseUpdate:l,shared:r.shared,effects:r.effects},e.updateQueue=a;return}e=a.lastBaseUpdate,e===null?a.firstBaseUpdate=t:e.next=t,a.lastBaseUpdate=t}function ml(e,t,a,r){var o=e.updateQueue;Tt=!1;var l=o.firstBaseUpdate,n=o.lastBaseUpdate,s=o.shared.pending;if(s!==null){o.shared.pending=null;var u=s,p=u.next;u.next=null,n===null?l=p:n.next=p,n=u;var v=e.alternate;v!==null&&(v=v.updateQueue,s=v.lastBaseUpdate,s!==n&&(s===null?v.firstBaseUpdate=p:s.next=p,v.lastBaseUpdate=u))}if(l!==null){var g=o.baseState;n=0,v=p=u=null,s=l;do{var x=s.lane,L=s.eventTime;if((r&x)===x){v!==null&&(v=v.next={eventTime:L,lane:0,tag:s.tag,payload:s.payload,callback:s.callback,next:null});e:{var C=e,A=s;switch(x=t,L=a,A.tag){case 1:if(C=A.payload,typeof C=="function"){g=C.call(L,g,x);break e}g=C;break e;case 3:C.flags=C.flags&-65537|128;case 0:if(C=A.payload,x=typeof C=="function"?C.call(L,g,x):C,x==null)break e;g=re({},g,x);break e;case 2:Tt=!0}}s.callback!==null&&s.lane!==0&&(e.flags|=64,x=o.effects,x===null?o.effects=[s]:x.push(s))}else L={eventTime:L,lane:x,tag:s.tag,payload:s.payload,callback:s.callback,next:null},v===null?(p=v=L,u=g):v=v.next=L,n|=x;if(s=s.next,s===null){if(s=o.shared.pending,s===null)break;x=s,s=x.next,x.next=null,o.lastBaseUpdate=x,o.shared.pending=null}}while(!0);if(v===null&&(u=g),o.baseState=u,o.firstBaseUpdate=p,o.lastBaseUpdate=v,t=o.shared.interleaved,t!==null){o=t;do n|=o.lane,o=o.next;while(o!==t)}else l===null&&(o.shared.lanes=0);ha|=n,e.lanes=n,e.memoizedState=g}}function bu(e,t,a){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var r=e[t],o=r.callback;if(o!==null){if(r.callback=null,r=a,typeof o!="function")throw Error(P(191,o));o.call(r)}}}var Yr={},dt=Kt(Yr),Wr=Kt(Yr),Vr=Kt(Yr);function ua(e){if(e===Yr)throw Error(P(174));return e}function Vi(e,t){switch(K(Vr,t),K(Wr,e),K(dt,Yr),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:On(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=On(t,e)}Y(dt),K(dt,t)}function Qa(){Y(dt),Y(Wr),Y(Vr)}function Qd(e){ua(Vr.current);var t=ua(dt.current),a=On(t,e.type);t!==a&&(K(Wr,e),K(dt,a))}function Gi(e){Wr.current===e&&(Y(dt),Y(Wr))}var te=Kt(0);function hl(e){for(var t=e;t!==null;){if(t.tag===13){var a=t.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||a.data==="$?"||a.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var wn=[];function $i(){for(var e=0;e<wn.length;e++)wn[e]._workInProgressVersionPrimary=null;wn.length=0}var Ro=St.ReactCurrentDispatcher,Ln=St.ReactCurrentBatchConfig,ma=0,ae=null,se=null,de=null,gl=!1,Ar=!1,Gr=0,pm=0;function we(){throw Error(P(321))}function Ri(e,t){if(t===null)return!1;for(var a=0;a<t.length&&a<e.length;a++)if(!rt(e[a],t[a]))return!1;return!0}function Ki(e,t,a,r,o,l){if(ma=l,ae=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,Ro.current=e===null||e.memoizedState===null?xm:vm,e=a(r,o),Ar){l=0;do{if(Ar=!1,Gr=0,25<=l)throw Error(P(301));l+=1,de=se=null,t.updateQueue=null,Ro.current=ym,e=a(r,o)}while(Ar)}if(Ro.current=xl,t=se!==null&&se.next!==null,ma=0,de=se=ae=null,gl=!1,t)throw Error(P(300));return e}function Xi(){var e=Gr!==0;return Gr=0,e}function it(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return de===null?ae.memoizedState=de=e:de=de.next=e,de}function Ke(){if(se===null){var e=ae.alternate;e=e!==null?e.memoizedState:null}else e=se.next;var t=de===null?ae.memoizedState:de.next;if(t!==null)de=t,se=e;else{if(e===null)throw Error(P(310));se=e,e={memoizedState:se.memoizedState,baseState:se.baseState,baseQueue:se.baseQueue,queue:se.queue,next:null},de===null?ae.memoizedState=de=e:de=de.next=e}return de}function $r(e,t){return typeof t=="function"?t(e):t}function kn(e){var t=Ke(),a=t.queue;if(a===null)throw Error(P(311));a.lastRenderedReducer=e;var r=se,o=r.baseQueue,l=a.pending;if(l!==null){if(o!==null){var n=o.next;o.next=l.next,l.next=n}r.baseQueue=o=l,a.pending=null}if(o!==null){l=o.next,r=r.baseState;var s=n=null,u=null,p=l;do{var v=p.lane;if((ma&v)===v)u!==null&&(u=u.next={lane:0,action:p.action,hasEagerState:p.hasEagerState,eagerState:p.eagerState,next:null}),r=p.hasEagerState?p.eagerState:e(r,p.action);else{var g={lane:v,action:p.action,hasEagerState:p.hasEagerState,eagerState:p.eagerState,next:null};u===null?(s=u=g,n=r):u=u.next=g,ae.lanes|=v,ha|=v}p=p.next}while(p!==null&&p!==l);u===null?n=r:u.next=s,rt(r,t.memoizedState)||(De=!0),t.memoizedState=r,t.baseState=n,t.baseQueue=u,a.lastRenderedState=r}if(e=a.interleaved,e!==null){o=e;do l=o.lane,ae.lanes|=l,ha|=l,o=o.next;while(o!==e)}else o===null&&(a.lanes=0);return[t.memoizedState,a.dispatch]}function In(e){var t=Ke(),a=t.queue;if(a===null)throw Error(P(311));a.lastRenderedReducer=e;var r=a.dispatch,o=a.pending,l=t.memoizedState;if(o!==null){a.pending=null;var n=o=o.next;do l=e(l,n.action),n=n.next;while(n!==o);rt(l,t.memoizedState)||(De=!0),t.memoizedState=l,t.baseQueue===null&&(t.baseState=l),a.lastRenderedState=l}return[l,r]}function Jd(){}function Yd(e,t){var a=ae,r=Ke(),o=t(),l=!rt(r.memoizedState,o);if(l&&(r.memoizedState=o,De=!0),r=r.queue,Qi(tf.bind(null,a,r,e),[e]),r.getSnapshot!==t||l||de!==null&&de.memoizedState.tag&1){if(a.flags|=2048,Rr(9,ef.bind(null,a,r,o,t),void 0,null),fe===null)throw Error(P(349));(ma&30)!==0||Zd(a,t,o)}return o}function Zd(e,t,a){e.flags|=16384,e={getSnapshot:t,value:a},t=ae.updateQueue,t===null?(t={lastEffect:null,stores:null},ae.updateQueue=t,t.stores=[e]):(a=t.stores,a===null?t.stores=[e]:a.push(e))}function ef(e,t,a,r){t.value=a,t.getSnapshot=r,af(t)&&rf(e)}function tf(e,t,a){return a(function(){af(t)&&rf(e)})}function af(e){var t=e.getSnapshot;e=e.value;try{var a=t();return!rt(e,a)}catch{return!0}}function rf(e){var t=bt(e,1);t!==null&&at(t,e,1,-1)}function Cu(e){var t=it();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:$r,lastRenderedState:e},t.queue=e,e=e.dispatch=gm.bind(null,ae,e),[t.memoizedState,e]}function Rr(e,t,a,r){return e={tag:e,create:t,destroy:a,deps:r,next:null},t=ae.updateQueue,t===null?(t={lastEffect:null,stores:null},ae.updateQueue=t,t.lastEffect=e.next=e):(a=t.lastEffect,a===null?t.lastEffect=e.next=e:(r=a.next,a.next=e,e.next=r,t.lastEffect=e)),e}function of(){return Ke().memoizedState}function Ko(e,t,a,r){var o=it();ae.flags|=e,o.memoizedState=Rr(1|t,a,void 0,r===void 0?null:r)}function Nl(e,t,a,r){var o=Ke();r=r===void 0?null:r;var l=void 0;if(se!==null){var n=se.memoizedState;if(l=n.destroy,r!==null&&Ri(r,n.deps)){o.memoizedState=Rr(t,a,l,r);return}}ae.flags|=e,o.memoizedState=Rr(1|t,a,l,r)}function Su(e,t){return Ko(8390656,8,e,t)}function Qi(e,t){return Nl(2048,8,e,t)}function lf(e,t){return Nl(4,2,e,t)}function nf(e,t){return Nl(4,4,e,t)}function sf(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function uf(e,t,a){return a=a!=null?a.concat([e]):null,Nl(4,4,sf.bind(null,t,e),a)}function Ji(){}function df(e,t){var a=Ke();t=t===void 0?null:t;var r=a.memoizedState;return r!==null&&t!==null&&Ri(t,r[1])?r[0]:(a.memoizedState=[e,t],e)}function ff(e,t){var a=Ke();t=t===void 0?null:t;var r=a.memoizedState;return r!==null&&t!==null&&Ri(t,r[1])?r[0]:(e=e(),a.memoizedState=[e,t],e)}function cf(e,t,a){return(ma&21)===0?(e.baseState&&(e.baseState=!1,De=!0),e.memoizedState=a):(rt(a,t)||(a=gd(),ae.lanes|=a,ha|=a,e.baseState=!0),t)}function mm(e,t){var a=G;G=a!==0&&4>a?a:4,e(!0);var r=Ln.transition;Ln.transition={};try{e(!1),t()}finally{G=a,Ln.transition=r}}function pf(){return Ke().memoizedState}function hm(e,t,a){var r=Wt(e);if(a={lane:r,action:a,hasEagerState:!1,eagerState:null,next:null},mf(e))hf(t,a);else if(a=Kd(e,t,a,r),a!==null){var o=Pe();at(a,e,r,o),gf(a,t,r)}}function gm(e,t,a){var r=Wt(e),o={lane:r,action:a,hasEagerState:!1,eagerState:null,next:null};if(mf(e))hf(t,o);else{var l=e.alternate;if(e.lanes===0&&(l===null||l.lanes===0)&&(l=t.lastRenderedReducer,l!==null))try{var n=t.lastRenderedState,s=l(n,a);if(o.hasEagerState=!0,o.eagerState=s,rt(s,n)){var u=t.interleaved;u===null?(o.next=o,_i(t)):(o.next=u.next,u.next=o),t.interleaved=o;return}}catch{}finally{}a=Kd(e,t,o,r),a!==null&&(o=Pe(),at(a,e,r,o),gf(a,t,r))}}function mf(e){var t=e.alternate;return e===ae||t!==null&&t===ae}function hf(e,t){Ar=gl=!0;var a=e.pending;a===null?t.next=t:(t.next=a.next,a.next=t),e.pending=t}function gf(e,t,a){if((a&4194240)!==0){var r=t.lanes;r&=e.pendingLanes,a|=r,t.lanes=a,Ai(e,a)}}var xl={readContext:Re,useCallback:we,useContext:we,useEffect:we,useImperativeHandle:we,useInsertionEffect:we,useLayoutEffect:we,useMemo:we,useReducer:we,useRef:we,useState:we,useDebugValue:we,useDeferredValue:we,useTransition:we,useMutableSource:we,useSyncExternalStore:we,useId:we,unstable_isNewReconciler:!1},xm={readContext:Re,useCallback:function(e,t){return it().memoizedState=[e,t===void 0?null:t],e},useContext:Re,useEffect:Su,useImperativeHandle:function(e,t,a){return a=a!=null?a.concat([e]):null,Ko(4194308,4,sf.bind(null,t,e),a)},useLayoutEffect:function(e,t){return Ko(4194308,4,e,t)},useInsertionEffect:function(e,t){return Ko(4,2,e,t)},useMemo:function(e,t){var a=it();return t=t===void 0?null:t,e=e(),a.memoizedState=[e,t],e},useReducer:function(e,t,a){var r=it();return t=a!==void 0?a(t):t,r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=hm.bind(null,ae,e),[r.memoizedState,e]},useRef:function(e){var t=it();return e={current:e},t.memoizedState=e},useState:Cu,useDebugValue:Ji,useDeferredValue:function(e){return it().memoizedState=e},useTransition:function(){var e=Cu(!1),t=e[0];return e=mm.bind(null,e[1]),it().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,a){var r=ae,o=it();if(Z){if(a===void 0)throw Error(P(407));a=a()}else{if(a=t(),fe===null)throw Error(P(349));(ma&30)!==0||Zd(r,t,a)}o.memoizedState=a;var l={value:a,getSnapshot:t};return o.queue=l,Su(tf.bind(null,r,l,e),[e]),r.flags|=2048,Rr(9,ef.bind(null,r,l,a,t),void 0,null),a},useId:function(){var e=it(),t=fe.identifierPrefix;if(Z){var a=wt,r=yt;a=(r&~(1<<32-tt(r)-1)).toString(32)+a,t=":"+t+"R"+a,a=Gr++,0<a&&(t+="H"+a.toString(32)),t+=":"}else a=pm++,t=":"+t+"r"+a.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},vm={readContext:Re,useCallback:df,useContext:Re,useEffect:Qi,useImperativeHandle:uf,useInsertionEffect:lf,useLayoutEffect:nf,useMemo:ff,useReducer:kn,useRef:of,useState:function(){return kn($r)},useDebugValue:Ji,useDeferredValue:function(e){var t=Ke();return cf(t,se.memoizedState,e)},useTransition:function(){var e=kn($r)[0],t=Ke().memoizedState;return[e,t]},useMutableSource:Jd,useSyncExternalStore:Yd,useId:pf,unstable_isNewReconciler:!1},ym={readContext:Re,useCallback:df,useContext:Re,useEffect:Qi,useImperativeHandle:uf,useInsertionEffect:lf,useLayoutEffect:nf,useMemo:ff,useReducer:In,useRef:of,useState:function(){return In($r)},useDebugValue:Ji,useDeferredValue:function(e){var t=Ke();return se===null?t.memoizedState=e:cf(t,se.memoizedState,e)},useTransition:function(){var e=In($r)[0],t=Ke().memoizedState;return[e,t]},useMutableSource:Jd,useSyncExternalStore:Yd,useId:pf,unstable_isNewReconciler:!1};function Ye(e,t){if(e&&e.defaultProps){t=re({},t),e=e.defaultProps;for(var a in e)t[a]===void 0&&(t[a]=e[a]);return t}return t}function oi(e,t,a,r){t=e.memoizedState,a=a(r,t),a=a==null?t:re({},t,a),e.memoizedState=a,e.lanes===0&&(e.updateQueue.baseState=a)}var Ml={isMounted:function(e){return(e=e._reactInternals)?va(e)===e:!1},enqueueSetState:function(e,t,a){e=e._reactInternals;var r=Pe(),o=Wt(e),l=Lt(r,o);l.payload=t,a!=null&&(l.callback=a),t=jt(e,l,o),t!==null&&(at(t,e,o,r),$o(t,e,o))},enqueueReplaceState:function(e,t,a){e=e._reactInternals;var r=Pe(),o=Wt(e),l=Lt(r,o);l.tag=1,l.payload=t,a!=null&&(l.callback=a),t=jt(e,l,o),t!==null&&(at(t,e,o,r),$o(t,e,o))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var a=Pe(),r=Wt(e),o=Lt(a,r);o.tag=2,t!=null&&(o.callback=t),t=jt(e,o,r),t!==null&&(at(t,e,r,a),$o(t,e,r))}};function Pu(e,t,a,r,o,l,n){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,l,n):t.prototype&&t.prototype.isPureReactComponent?!zr(a,r)||!zr(o,l):!0}function xf(e,t,a){var r=!1,o=$t,l=t.contextType;return typeof l=="object"&&l!==null?l=Re(l):(o=Fe(t)?ca:Ie.current,r=t.contextTypes,l=(r=r!=null)?Ra(e,o):$t),t=new t(a,l),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=Ml,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=o,e.__reactInternalMemoizedMaskedChildContext=l),t}function Au(e,t,a,r){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(a,r),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(a,r),t.state!==e&&Ml.enqueueReplaceState(t,t.state,null)}function li(e,t,a,r){var o=e.stateNode;o.props=a,o.state=e.memoizedState,o.refs={},Wi(e);var l=t.contextType;typeof l=="object"&&l!==null?o.context=Re(l):(l=Fe(t)?ca:Ie.current,o.context=Ra(e,l)),o.state=e.memoizedState,l=t.getDerivedStateFromProps,typeof l=="function"&&(oi(e,t,l,a),o.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof o.getSnapshotBeforeUpdate=="function"||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(t=o.state,typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount(),t!==o.state&&Ml.enqueueReplaceState(o,o.state,null),ml(e,a,o,r),o.state=e.memoizedState),typeof o.componentDidMount=="function"&&(e.flags|=4194308)}function Ja(e,t){try{var a="",r=t;do a+=Xc(r),r=r.return;while(r);var o=a}catch(l){o=`
Error generating stack: `+l.message+`
`+l.stack}return{value:e,source:t,stack:o,digest:null}}function bn(e,t,a){return{value:e,source:null,stack:a??null,digest:t??null}}function ni(e,t){try{console.error(t.value)}catch(a){setTimeout(function(){throw a})}}var wm=typeof WeakMap=="function"?WeakMap:Map;function vf(e,t,a){a=Lt(-1,a),a.tag=3,a.payload={element:null};var r=t.value;return a.callback=function(){yl||(yl=!0,gi=r),ni(e,t)},a}function yf(e,t,a){a=Lt(-1,a),a.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r=="function"){var o=t.value;a.payload=function(){return r(o)},a.callback=function(){ni(e,t)}}var l=e.stateNode;return l!==null&&typeof l.componentDidCatch=="function"&&(a.callback=function(){ni(e,t),typeof r!="function"&&(_t===null?_t=new Set([this]):_t.add(this));var n=t.stack;this.componentDidCatch(t.value,{componentStack:n!==null?n:""})}),a}function Nu(e,t,a){var r=e.pingCache;if(r===null){r=e.pingCache=new wm;var o=new Set;r.set(t,o)}else o=r.get(t),o===void 0&&(o=new Set,r.set(t,o));o.has(a)||(o.add(a),e=Bm.bind(null,e,t,a),t.then(e,e))}function Mu(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function Du(e,t,a,r,o){return(e.mode&1)===0?(e===t?e.flags|=65536:(e.flags|=128,a.flags|=131072,a.flags&=-52805,a.tag===1&&(a.alternate===null?a.tag=17:(t=Lt(-1,1),t.tag=2,jt(a,t,1))),a.lanes|=1),e):(e.flags|=65536,e.lanes=o,e)}var Lm=St.ReactCurrentOwner,De=!1;function Se(e,t,a,r){t.child=e===null?Rd(t,null,a,r):Xa(t,e.child,a,r)}function Tu(e,t,a,r,o){a=a.render;var l=t.ref;return Va(t,o),r=Ki(e,t,a,r,l,o),a=Xi(),e!==null&&!De?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~o,Ct(e,t,o)):(Z&&a&&qi(t),t.flags|=1,Se(e,t,r,o),t.child)}function Fu(e,t,a,r,o){if(e===null){var l=a.type;return typeof l=="function"&&!ls(l)&&l.defaultProps===void 0&&a.compare===null&&a.defaultProps===void 0?(t.tag=15,t.type=l,wf(e,t,l,r,o)):(e=Yo(a.type,null,r,t,t.mode,o),e.ref=t.ref,e.return=t,t.child=e)}if(l=e.child,(e.lanes&o)===0){var n=l.memoizedProps;if(a=a.compare,a=a!==null?a:zr,a(n,r)&&e.ref===t.ref)return Ct(e,t,o)}return t.flags|=1,e=Vt(l,r),e.ref=t.ref,e.return=t,t.child=e}function wf(e,t,a,r,o){if(e!==null){var l=e.memoizedProps;if(zr(l,r)&&e.ref===t.ref)if(De=!1,t.pendingProps=r=l,(e.lanes&o)!==0)(e.flags&131072)!==0&&(De=!0);else return t.lanes=e.lanes,Ct(e,t,o)}return ii(e,t,a,r,o)}function Lf(e,t,a){var r=t.pendingProps,o=r.children,l=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((t.mode&1)===0)t.memoizedState={baseLanes:0,cachePool:null,transitions:null},K(za,Ee),Ee|=a;else{if((a&1073741824)===0)return e=l!==null?l.baseLanes|a:a,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,K(za,Ee),Ee|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=l!==null?l.baseLanes:a,K(za,Ee),Ee|=r}else l!==null?(r=l.baseLanes|a,t.memoizedState=null):r=a,K(za,Ee),Ee|=r;return Se(e,t,o,a),t.child}function kf(e,t){var a=t.ref;(e===null&&a!==null||e!==null&&e.ref!==a)&&(t.flags|=512,t.flags|=2097152)}function ii(e,t,a,r,o){var l=Fe(a)?ca:Ie.current;return l=Ra(t,l),Va(t,o),a=Ki(e,t,a,r,l,o),r=Xi(),e!==null&&!De?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~o,Ct(e,t,o)):(Z&&r&&qi(t),t.flags|=1,Se(e,t,a,o),t.child)}function Bu(e,t,a,r,o){if(Fe(a)){var l=!0;ul(t)}else l=!1;if(Va(t,o),t.stateNode===null)Xo(e,t),xf(t,a,r),li(t,a,r,o),r=!0;else if(e===null){var n=t.stateNode,s=t.memoizedProps;n.props=s;var u=n.context,p=a.contextType;typeof p=="object"&&p!==null?p=Re(p):(p=Fe(a)?ca:Ie.current,p=Ra(t,p));var v=a.getDerivedStateFromProps,g=typeof v=="function"||typeof n.getSnapshotBeforeUpdate=="function";g||typeof n.UNSAFE_componentWillReceiveProps!="function"&&typeof n.componentWillReceiveProps!="function"||(s!==r||u!==p)&&Au(t,n,r,p),Tt=!1;var x=t.memoizedState;n.state=x,ml(t,r,n,o),u=t.memoizedState,s!==r||x!==u||Te.current||Tt?(typeof v=="function"&&(oi(t,a,v,r),u=t.memoizedState),(s=Tt||Pu(t,a,s,r,x,u,p))?(g||typeof n.UNSAFE_componentWillMount!="function"&&typeof n.componentWillMount!="function"||(typeof n.componentWillMount=="function"&&n.componentWillMount(),typeof n.UNSAFE_componentWillMount=="function"&&n.UNSAFE_componentWillMount()),typeof n.componentDidMount=="function"&&(t.flags|=4194308)):(typeof n.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=u),n.props=r,n.state=u,n.context=p,r=s):(typeof n.componentDidMount=="function"&&(t.flags|=4194308),r=!1)}else{n=t.stateNode,Xd(e,t),s=t.memoizedProps,p=t.type===t.elementType?s:Ye(t.type,s),n.props=p,g=t.pendingProps,x=n.context,u=a.contextType,typeof u=="object"&&u!==null?u=Re(u):(u=Fe(a)?ca:Ie.current,u=Ra(t,u));var L=a.getDerivedStateFromProps;(v=typeof L=="function"||typeof n.getSnapshotBeforeUpdate=="function")||typeof n.UNSAFE_componentWillReceiveProps!="function"&&typeof n.componentWillReceiveProps!="function"||(s!==g||x!==u)&&Au(t,n,r,u),Tt=!1,x=t.memoizedState,n.state=x,ml(t,r,n,o);var C=t.memoizedState;s!==g||x!==C||Te.current||Tt?(typeof L=="function"&&(oi(t,a,L,r),C=t.memoizedState),(p=Tt||Pu(t,a,p,r,x,C,u)||!1)?(v||typeof n.UNSAFE_componentWillUpdate!="function"&&typeof n.componentWillUpdate!="function"||(typeof n.componentWillUpdate=="function"&&n.componentWillUpdate(r,C,u),typeof n.UNSAFE_componentWillUpdate=="function"&&n.UNSAFE_componentWillUpdate(r,C,u)),typeof n.componentDidUpdate=="function"&&(t.flags|=4),typeof n.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof n.componentDidUpdate!="function"||s===e.memoizedProps&&x===e.memoizedState||(t.flags|=4),typeof n.getSnapshotBeforeUpdate!="function"||s===e.memoizedProps&&x===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=C),n.props=r,n.state=C,n.context=u,r=p):(typeof n.componentDidUpdate!="function"||s===e.memoizedProps&&x===e.memoizedState||(t.flags|=4),typeof n.getSnapshotBeforeUpdate!="function"||s===e.memoizedProps&&x===e.memoizedState||(t.flags|=1024),r=!1)}return si(e,t,a,r,l,o)}function si(e,t,a,r,o,l){kf(e,t);var n=(t.flags&128)!==0;if(!r&&!n)return o&&yu(t,a,!1),Ct(e,t,l);r=t.stateNode,Lm.current=t;var s=n&&typeof a.getDerivedStateFromError!="function"?null:r.render();return t.flags|=1,e!==null&&n?(t.child=Xa(t,e.child,null,l),t.child=Xa(t,null,s,l)):Se(e,t,s,l),t.memoizedState=r.state,o&&yu(t,a,!0),t.child}function If(e){var t=e.stateNode;t.pendingContext?vu(e,t.pendingContext,t.pendingContext!==t.context):t.context&&vu(e,t.context,!1),Vi(e,t.containerInfo)}function Eu(e,t,a,r,o){return Ka(),Ui(o),t.flags|=256,Se(e,t,a,r),t.child}var ui={dehydrated:null,treeContext:null,retryLane:0};function di(e){return{baseLanes:e,cachePool:null,transitions:null}}function bf(e,t,a){var r=t.pendingProps,o=te.current,l=!1,n=(t.flags&128)!==0,s;if((s=n)||(s=e!==null&&e.memoizedState===null?!1:(o&2)!==0),s?(l=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(o|=1),K(te,o&1),e===null)return ai(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?((t.mode&1)===0?t.lanes=1:e.data==="$!"?t.lanes=8:t.lanes=1073741824,null):(n=r.children,e=r.fallback,l?(r=t.mode,l=t.child,n={mode:"hidden",children:n},(r&1)===0&&l!==null?(l.childLanes=0,l.pendingProps=n):l=Fl(n,r,0,null),e=fa(e,r,a,null),l.return=t,e.return=t,l.sibling=e,t.child=l,t.child.memoizedState=di(a),t.memoizedState=ui,e):Yi(t,n));if(o=e.memoizedState,o!==null&&(s=o.dehydrated,s!==null))return km(e,t,n,r,s,o,a);if(l){l=r.fallback,n=t.mode,o=e.child,s=o.sibling;var u={mode:"hidden",children:r.children};return(n&1)===0&&t.child!==o?(r=t.child,r.childLanes=0,r.pendingProps=u,t.deletions=null):(r=Vt(o,u),r.subtreeFlags=o.subtreeFlags&14680064),s!==null?l=Vt(s,l):(l=fa(l,n,a,null),l.flags|=2),l.return=t,r.return=t,r.sibling=l,t.child=r,r=l,l=t.child,n=e.child.memoizedState,n=n===null?di(a):{baseLanes:n.baseLanes|a,cachePool:null,transitions:n.transitions},l.memoizedState=n,l.childLanes=e.childLanes&~a,t.memoizedState=ui,r}return l=e.child,e=l.sibling,r=Vt(l,{mode:"visible",children:r.children}),(t.mode&1)===0&&(r.lanes=a),r.return=t,r.sibling=null,e!==null&&(a=t.deletions,a===null?(t.deletions=[e],t.flags|=16):a.push(e)),t.child=r,t.memoizedState=null,r}function Yi(e,t){return t=Fl({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function Ho(e,t,a,r){return r!==null&&Ui(r),Xa(t,e.child,null,a),e=Yi(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function km(e,t,a,r,o,l,n){if(a)return t.flags&256?(t.flags&=-257,r=bn(Error(P(422))),Ho(e,t,n,r)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(l=r.fallback,o=t.mode,r=Fl({mode:"visible",children:r.children},o,0,null),l=fa(l,o,n,null),l.flags|=2,r.return=t,l.return=t,r.sibling=l,t.child=r,(t.mode&1)!==0&&Xa(t,e.child,null,n),t.child.memoizedState=di(n),t.memoizedState=ui,l);if((t.mode&1)===0)return Ho(e,t,n,null);if(o.data==="$!"){if(r=o.nextSibling&&o.nextSibling.dataset,r)var s=r.dgst;return r=s,l=Error(P(419)),r=bn(l,r,void 0),Ho(e,t,n,r)}if(s=(n&e.childLanes)!==0,De||s){if(r=fe,r!==null){switch(n&-n){case 4:o=2;break;case 16:o=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:o=32;break;case 536870912:o=268435456;break;default:o=0}o=(o&(r.suspendedLanes|n))!==0?0:o,o!==0&&o!==l.retryLane&&(l.retryLane=o,bt(e,o),at(r,e,o,-1))}return os(),r=bn(Error(P(421))),Ho(e,t,n,r)}return o.data==="$?"?(t.flags|=128,t.child=e.child,t=Em.bind(null,e),o._reactRetry=t,null):(e=l.treeContext,qe=Ht(o.nextSibling),Oe=t,Z=!0,et=null,e!==null&&(We[Ve++]=yt,We[Ve++]=wt,We[Ve++]=pa,yt=e.id,wt=e.overflow,pa=t),t=Yi(t,r.children),t.flags|=4096,t)}function qu(e,t,a){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),ri(e.return,t,a)}function Cn(e,t,a,r,o){var l=e.memoizedState;l===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:a,tailMode:o}:(l.isBackwards=t,l.rendering=null,l.renderingStartTime=0,l.last=r,l.tail=a,l.tailMode=o)}function Cf(e,t,a){var r=t.pendingProps,o=r.revealOrder,l=r.tail;if(Se(e,t,r.children,a),r=te.current,(r&2)!==0)r=r&1|2,t.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&qu(e,a,t);else if(e.tag===19)qu(e,a,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(K(te,r),(t.mode&1)===0)t.memoizedState=null;else switch(o){case"forwards":for(a=t.child,o=null;a!==null;)e=a.alternate,e!==null&&hl(e)===null&&(o=a),a=a.sibling;a=o,a===null?(o=t.child,t.child=null):(o=a.sibling,a.sibling=null),Cn(t,!1,o,a,l);break;case"backwards":for(a=null,o=t.child,t.child=null;o!==null;){if(e=o.alternate,e!==null&&hl(e)===null){t.child=o;break}e=o.sibling,o.sibling=a,a=o,o=e}Cn(t,!0,a,null,l);break;case"together":Cn(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function Xo(e,t){(t.mode&1)===0&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function Ct(e,t,a){if(e!==null&&(t.dependencies=e.dependencies),ha|=t.lanes,(a&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(P(153));if(t.child!==null){for(e=t.child,a=Vt(e,e.pendingProps),t.child=a,a.return=t;e.sibling!==null;)e=e.sibling,a=a.sibling=Vt(e,e.pendingProps),a.return=t;a.sibling=null}return t.child}function Im(e,t,a){switch(t.tag){case 3:If(t),Ka();break;case 5:Qd(t);break;case 1:Fe(t.type)&&ul(t);break;case 4:Vi(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,o=t.memoizedProps.value;K(cl,r._currentValue),r._currentValue=o;break;case 13:if(r=t.memoizedState,r!==null)return r.dehydrated!==null?(K(te,te.current&1),t.flags|=128,null):(a&t.child.childLanes)!==0?bf(e,t,a):(K(te,te.current&1),e=Ct(e,t,a),e!==null?e.sibling:null);K(te,te.current&1);break;case 19:if(r=(a&t.childLanes)!==0,(e.flags&128)!==0){if(r)return Cf(e,t,a);t.flags|=128}if(o=t.memoizedState,o!==null&&(o.rendering=null,o.tail=null,o.lastEffect=null),K(te,te.current),r)break;return null;case 22:case 23:return t.lanes=0,Lf(e,t,a)}return Ct(e,t,a)}var Sf,fi,Pf,Af;Sf=function(e,t){for(var a=t.child;a!==null;){if(a.tag===5||a.tag===6)e.appendChild(a.stateNode);else if(a.tag!==4&&a.child!==null){a.child.return=a,a=a.child;continue}if(a===t)break;for(;a.sibling===null;){if(a.return===null||a.return===t)return;a=a.return}a.sibling.return=a.return,a=a.sibling}};fi=function(){};Pf=function(e,t,a,r){var o=e.memoizedProps;if(o!==r){e=t.stateNode,ua(dt.current);var l=null;switch(a){case"input":o=Fn(e,o),r=Fn(e,r),l=[];break;case"select":o=re({},o,{value:void 0}),r=re({},r,{value:void 0}),l=[];break;case"textarea":o=qn(e,o),r=qn(e,r),l=[];break;default:typeof o.onClick!="function"&&typeof r.onClick=="function"&&(e.onclick=il)}Un(a,r);var n;a=null;for(p in o)if(!r.hasOwnProperty(p)&&o.hasOwnProperty(p)&&o[p]!=null)if(p==="style"){var s=o[p];for(n in s)s.hasOwnProperty(n)&&(a||(a={}),a[n]="")}else p!=="dangerouslySetInnerHTML"&&p!=="children"&&p!=="suppressContentEditableWarning"&&p!=="suppressHydrationWarning"&&p!=="autoFocus"&&(Tr.hasOwnProperty(p)?l||(l=[]):(l=l||[]).push(p,null));for(p in r){var u=r[p];if(s=o?.[p],r.hasOwnProperty(p)&&u!==s&&(u!=null||s!=null))if(p==="style")if(s){for(n in s)!s.hasOwnProperty(n)||u&&u.hasOwnProperty(n)||(a||(a={}),a[n]="");for(n in u)u.hasOwnProperty(n)&&s[n]!==u[n]&&(a||(a={}),a[n]=u[n])}else a||(l||(l=[]),l.push(p,a)),a=u;else p==="dangerouslySetInnerHTML"?(u=u?u.__html:void 0,s=s?s.__html:void 0,u!=null&&s!==u&&(l=l||[]).push(p,u)):p==="children"?typeof u!="string"&&typeof u!="number"||(l=l||[]).push(p,""+u):p!=="suppressContentEditableWarning"&&p!=="suppressHydrationWarning"&&(Tr.hasOwnProperty(p)?(u!=null&&p==="onScroll"&&J("scroll",e),l||s===u||(l=[])):(l=l||[]).push(p,u))}a&&(l=l||[]).push("style",a);var p=l;(t.updateQueue=p)&&(t.flags|=4)}};Af=function(e,t,a,r){a!==r&&(t.flags|=4)};function gr(e,t){if(!Z)switch(e.tailMode){case"hidden":t=e.tail;for(var a=null;t!==null;)t.alternate!==null&&(a=t),t=t.sibling;a===null?e.tail=null:a.sibling=null;break;case"collapsed":a=e.tail;for(var r=null;a!==null;)a.alternate!==null&&(r=a),a=a.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Le(e){var t=e.alternate!==null&&e.alternate.child===e.child,a=0,r=0;if(t)for(var o=e.child;o!==null;)a|=o.lanes|o.childLanes,r|=o.subtreeFlags&14680064,r|=o.flags&14680064,o.return=e,o=o.sibling;else for(o=e.child;o!==null;)a|=o.lanes|o.childLanes,r|=o.subtreeFlags,r|=o.flags,o.return=e,o=o.sibling;return e.subtreeFlags|=r,e.childLanes=a,t}function bm(e,t,a){var r=t.pendingProps;switch(Oi(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Le(t),null;case 1:return Fe(t.type)&&sl(),Le(t),null;case 3:return r=t.stateNode,Qa(),Y(Te),Y(Ie),$i(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(Uo(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,et!==null&&(yi(et),et=null))),fi(e,t),Le(t),null;case 5:Gi(t);var o=ua(Vr.current);if(a=t.type,e!==null&&t.stateNode!=null)Pf(e,t,a,r,o),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!r){if(t.stateNode===null)throw Error(P(166));return Le(t),null}if(e=ua(dt.current),Uo(t)){r=t.stateNode,a=t.type;var l=t.memoizedProps;switch(r[st]=t,r[_r]=l,e=(t.mode&1)!==0,a){case"dialog":J("cancel",r),J("close",r);break;case"iframe":case"object":case"embed":J("load",r);break;case"video":case"audio":for(o=0;o<kr.length;o++)J(kr[o],r);break;case"source":J("error",r);break;case"img":case"image":case"link":J("error",r),J("load",r);break;case"details":J("toggle",r);break;case"input":Vs(r,l),J("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!l.multiple},J("invalid",r);break;case"textarea":$s(r,l),J("invalid",r)}Un(a,l),o=null;for(var n in l)if(l.hasOwnProperty(n)){var s=l[n];n==="children"?typeof s=="string"?r.textContent!==s&&(l.suppressHydrationWarning!==!0&&Oo(r.textContent,s,e),o=["children",s]):typeof s=="number"&&r.textContent!==""+s&&(l.suppressHydrationWarning!==!0&&Oo(r.textContent,s,e),o=["children",""+s]):Tr.hasOwnProperty(n)&&s!=null&&n==="onScroll"&&J("scroll",r)}switch(a){case"input":Co(r),Gs(r,l,!0);break;case"textarea":Co(r),Rs(r);break;case"select":case"option":break;default:typeof l.onClick=="function"&&(r.onclick=il)}r=o,t.updateQueue=r,r!==null&&(t.flags|=4)}else{n=o.nodeType===9?o:o.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=td(a)),e==="http://www.w3.org/1999/xhtml"?a==="script"?(e=n.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is=="string"?e=n.createElement(a,{is:r.is}):(e=n.createElement(a),a==="select"&&(n=e,r.multiple?n.multiple=!0:r.size&&(n.size=r.size))):e=n.createElementNS(e,a),e[st]=t,e[_r]=r,Sf(e,t,!1,!1),t.stateNode=e;e:{switch(n=zn(a,r),a){case"dialog":J("cancel",e),J("close",e),o=r;break;case"iframe":case"object":case"embed":J("load",e),o=r;break;case"video":case"audio":for(o=0;o<kr.length;o++)J(kr[o],e);o=r;break;case"source":J("error",e),o=r;break;case"img":case"image":case"link":J("error",e),J("load",e),o=r;break;case"details":J("toggle",e),o=r;break;case"input":Vs(e,r),o=Fn(e,r),J("invalid",e);break;case"option":o=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},o=re({},r,{value:void 0}),J("invalid",e);break;case"textarea":$s(e,r),o=qn(e,r),J("invalid",e);break;default:o=r}Un(a,o),s=o;for(l in s)if(s.hasOwnProperty(l)){var u=s[l];l==="style"?od(e,u):l==="dangerouslySetInnerHTML"?(u=u?u.__html:void 0,u!=null&&ad(e,u)):l==="children"?typeof u=="string"?(a!=="textarea"||u!=="")&&Fr(e,u):typeof u=="number"&&Fr(e,""+u):l!=="suppressContentEditableWarning"&&l!=="suppressHydrationWarning"&&l!=="autoFocus"&&(Tr.hasOwnProperty(l)?u!=null&&l==="onScroll"&&J("scroll",e):u!=null&&ki(e,l,u,n))}switch(a){case"input":Co(e),Gs(e,r,!1);break;case"textarea":Co(e),Rs(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Gt(r.value));break;case"select":e.multiple=!!r.multiple,l=r.value,l!=null?Ha(e,!!r.multiple,l,!1):r.defaultValue!=null&&Ha(e,!!r.multiple,r.defaultValue,!0);break;default:typeof o.onClick=="function"&&(e.onclick=il)}switch(a){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return Le(t),null;case 6:if(e&&t.stateNode!=null)Af(e,t,e.memoizedProps,r);else{if(typeof r!="string"&&t.stateNode===null)throw Error(P(166));if(a=ua(Vr.current),ua(dt.current),Uo(t)){if(r=t.stateNode,a=t.memoizedProps,r[st]=t,(l=r.nodeValue!==a)&&(e=Oe,e!==null))switch(e.tag){case 3:Oo(r.nodeValue,a,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&Oo(r.nodeValue,a,(e.mode&1)!==0)}l&&(t.flags|=4)}else r=(a.nodeType===9?a:a.ownerDocument).createTextNode(r),r[st]=t,t.stateNode=r}return Le(t),null;case 13:if(Y(te),r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(Z&&qe!==null&&(t.mode&1)!==0&&(t.flags&128)===0)Gd(),Ka(),t.flags|=98560,l=!1;else if(l=Uo(t),r!==null&&r.dehydrated!==null){if(e===null){if(!l)throw Error(P(318));if(l=t.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(P(317));l[st]=t}else Ka(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;Le(t),l=!1}else et!==null&&(yi(et),et=null),l=!0;if(!l)return t.flags&65536?t:null}return(t.flags&128)!==0?(t.lanes=a,t):(r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(t.child.flags|=8192,(t.mode&1)!==0&&(e===null||(te.current&1)!==0?ue===0&&(ue=3):os())),t.updateQueue!==null&&(t.flags|=4),Le(t),null);case 4:return Qa(),fi(e,t),e===null&&Hr(t.stateNode.containerInfo),Le(t),null;case 10:return ji(t.type._context),Le(t),null;case 17:return Fe(t.type)&&sl(),Le(t),null;case 19:if(Y(te),l=t.memoizedState,l===null)return Le(t),null;if(r=(t.flags&128)!==0,n=l.rendering,n===null)if(r)gr(l,!1);else{if(ue!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(n=hl(e),n!==null){for(t.flags|=128,gr(l,!1),r=n.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),t.subtreeFlags=0,r=a,a=t.child;a!==null;)l=a,e=r,l.flags&=14680066,n=l.alternate,n===null?(l.childLanes=0,l.lanes=e,l.child=null,l.subtreeFlags=0,l.memoizedProps=null,l.memoizedState=null,l.updateQueue=null,l.dependencies=null,l.stateNode=null):(l.childLanes=n.childLanes,l.lanes=n.lanes,l.child=n.child,l.subtreeFlags=0,l.deletions=null,l.memoizedProps=n.memoizedProps,l.memoizedState=n.memoizedState,l.updateQueue=n.updateQueue,l.type=n.type,e=n.dependencies,l.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),a=a.sibling;return K(te,te.current&1|2),t.child}e=e.sibling}l.tail!==null&&le()>Ya&&(t.flags|=128,r=!0,gr(l,!1),t.lanes=4194304)}else{if(!r)if(e=hl(n),e!==null){if(t.flags|=128,r=!0,a=e.updateQueue,a!==null&&(t.updateQueue=a,t.flags|=4),gr(l,!0),l.tail===null&&l.tailMode==="hidden"&&!n.alternate&&!Z)return Le(t),null}else 2*le()-l.renderingStartTime>Ya&&a!==1073741824&&(t.flags|=128,r=!0,gr(l,!1),t.lanes=4194304);l.isBackwards?(n.sibling=t.child,t.child=n):(a=l.last,a!==null?a.sibling=n:t.child=n,l.last=n)}return l.tail!==null?(t=l.tail,l.rendering=t,l.tail=t.sibling,l.renderingStartTime=le(),t.sibling=null,a=te.current,K(te,r?a&1|2:a&1),t):(Le(t),null);case 22:case 23:return rs(),r=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(t.flags|=8192),r&&(t.mode&1)!==0?(Ee&1073741824)!==0&&(Le(t),t.subtreeFlags&6&&(t.flags|=8192)):Le(t),null;case 24:return null;case 25:return null}throw Error(P(156,t.tag))}function Cm(e,t){switch(Oi(t),t.tag){case 1:return Fe(t.type)&&sl(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Qa(),Y(Te),Y(Ie),$i(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 5:return Gi(t),null;case 13:if(Y(te),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(P(340));Ka()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return Y(te),null;case 4:return Qa(),null;case 10:return ji(t.type._context),null;case 22:case 23:return rs(),null;case 24:return null;default:return null}}var jo=!1,ke=!1,Sm=typeof WeakSet=="function"?WeakSet:Set,D=null;function Ua(e,t){var a=e.ref;if(a!==null)if(typeof a=="function")try{a(null)}catch(r){oe(e,t,r)}else a.current=null}function ci(e,t,a){try{a()}catch(r){oe(e,t,r)}}var Ou=!1;function Pm(e,t){if(Xn=ol,e=Td(),Ei(e)){if("selectionStart"in e)var a={start:e.selectionStart,end:e.selectionEnd};else e:{a=(a=e.ownerDocument)&&a.defaultView||window;var r=a.getSelection&&a.getSelection();if(r&&r.rangeCount!==0){a=r.anchorNode;var o=r.anchorOffset,l=r.focusNode;r=r.focusOffset;try{a.nodeType,l.nodeType}catch{a=null;break e}var n=0,s=-1,u=-1,p=0,v=0,g=e,x=null;t:for(;;){for(var L;g!==a||o!==0&&g.nodeType!==3||(s=n+o),g!==l||r!==0&&g.nodeType!==3||(u=n+r),g.nodeType===3&&(n+=g.nodeValue.length),(L=g.firstChild)!==null;)x=g,g=L;for(;;){if(g===e)break t;if(x===a&&++p===o&&(s=n),x===l&&++v===r&&(u=n),(L=g.nextSibling)!==null)break;g=x,x=g.parentNode}g=L}a=s===-1||u===-1?null:{start:s,end:u}}else a=null}a=a||{start:0,end:0}}else a=null;for(Qn={focusedElem:e,selectionRange:a},ol=!1,D=t;D!==null;)if(t=D,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,D=e;else for(;D!==null;){t=D;try{var C=t.alternate;if((t.flags&1024)!==0)switch(t.tag){case 0:case 11:case 15:break;case 1:if(C!==null){var A=C.memoizedProps,E=C.memoizedState,m=t.stateNode,c=m.getSnapshotBeforeUpdate(t.elementType===t.type?A:Ye(t.type,A),E);m.__reactInternalSnapshotBeforeUpdate=c}break;case 3:var h=t.stateNode.containerInfo;h.nodeType===1?h.textContent="":h.nodeType===9&&h.documentElement&&h.removeChild(h.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(P(163))}}catch(w){oe(t,t.return,w)}if(e=t.sibling,e!==null){e.return=t.return,D=e;break}D=t.return}return C=Ou,Ou=!1,C}function Nr(e,t,a){var r=t.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var o=r=r.next;do{if((o.tag&e)===e){var l=o.destroy;o.destroy=void 0,l!==void 0&&ci(t,a,l)}o=o.next}while(o!==r)}}function Dl(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var a=t=t.next;do{if((a.tag&e)===e){var r=a.create;a.destroy=r()}a=a.next}while(a!==t)}}function pi(e){var t=e.ref;if(t!==null){var a=e.stateNode;switch(e.tag){case 5:e=a;break;default:e=a}typeof t=="function"?t(e):t.current=e}}function Nf(e){var t=e.alternate;t!==null&&(e.alternate=null,Nf(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[st],delete t[_r],delete t[Zn],delete t[um],delete t[dm])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Mf(e){return e.tag===5||e.tag===3||e.tag===4}function Uu(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Mf(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function mi(e,t,a){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?a.nodeType===8?a.parentNode.insertBefore(e,t):a.insertBefore(e,t):(a.nodeType===8?(t=a.parentNode,t.insertBefore(e,a)):(t=a,t.appendChild(e)),a=a._reactRootContainer,a!=null||t.onclick!==null||(t.onclick=il));else if(r!==4&&(e=e.child,e!==null))for(mi(e,t,a),e=e.sibling;e!==null;)mi(e,t,a),e=e.sibling}function hi(e,t,a){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?a.insertBefore(e,t):a.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(hi(e,t,a),e=e.sibling;e!==null;)hi(e,t,a),e=e.sibling}var ge=null,Ze=!1;function Mt(e,t,a){for(a=a.child;a!==null;)Df(e,t,a),a=a.sibling}function Df(e,t,a){if(ut&&typeof ut.onCommitFiberUnmount=="function")try{ut.onCommitFiberUnmount(Il,a)}catch{}switch(a.tag){case 5:ke||Ua(a,t);case 6:var r=ge,o=Ze;ge=null,Mt(e,t,a),ge=r,Ze=o,ge!==null&&(Ze?(e=ge,a=a.stateNode,e.nodeType===8?e.parentNode.removeChild(a):e.removeChild(a)):ge.removeChild(a.stateNode));break;case 18:ge!==null&&(Ze?(e=ge,a=a.stateNode,e.nodeType===8?vn(e.parentNode,a):e.nodeType===1&&vn(e,a),Or(e)):vn(ge,a.stateNode));break;case 4:r=ge,o=Ze,ge=a.stateNode.containerInfo,Ze=!0,Mt(e,t,a),ge=r,Ze=o;break;case 0:case 11:case 14:case 15:if(!ke&&(r=a.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){o=r=r.next;do{var l=o,n=l.destroy;l=l.tag,n!==void 0&&((l&2)!==0||(l&4)!==0)&&ci(a,t,n),o=o.next}while(o!==r)}Mt(e,t,a);break;case 1:if(!ke&&(Ua(a,t),r=a.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=a.memoizedProps,r.state=a.memoizedState,r.componentWillUnmount()}catch(s){oe(a,t,s)}Mt(e,t,a);break;case 21:Mt(e,t,a);break;case 22:a.mode&1?(ke=(r=ke)||a.memoizedState!==null,Mt(e,t,a),ke=r):Mt(e,t,a);break;default:Mt(e,t,a)}}function zu(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var a=e.stateNode;a===null&&(a=e.stateNode=new Sm),t.forEach(function(r){var o=qm.bind(null,e,r);a.has(r)||(a.add(r),r.then(o,o))})}}function Je(e,t){var a=t.deletions;if(a!==null)for(var r=0;r<a.length;r++){var o=a[r];try{var l=e,n=t,s=n;e:for(;s!==null;){switch(s.tag){case 5:ge=s.stateNode,Ze=!1;break e;case 3:ge=s.stateNode.containerInfo,Ze=!0;break e;case 4:ge=s.stateNode.containerInfo,Ze=!0;break e}s=s.return}if(ge===null)throw Error(P(160));Df(l,n,o),ge=null,Ze=!1;var u=o.alternate;u!==null&&(u.return=null),o.return=null}catch(p){oe(o,t,p)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)Tf(t,e),t=t.sibling}function Tf(e,t){var a=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(Je(t,e),nt(e),r&4){try{Nr(3,e,e.return),Dl(3,e)}catch(A){oe(e,e.return,A)}try{Nr(5,e,e.return)}catch(A){oe(e,e.return,A)}}break;case 1:Je(t,e),nt(e),r&512&&a!==null&&Ua(a,a.return);break;case 5:if(Je(t,e),nt(e),r&512&&a!==null&&Ua(a,a.return),e.flags&32){var o=e.stateNode;try{Fr(o,"")}catch(A){oe(e,e.return,A)}}if(r&4&&(o=e.stateNode,o!=null)){var l=e.memoizedProps,n=a!==null?a.memoizedProps:l,s=e.type,u=e.updateQueue;if(e.updateQueue=null,u!==null)try{s==="input"&&l.type==="radio"&&l.name!=null&&Zu(o,l),zn(s,n);var p=zn(s,l);for(n=0;n<u.length;n+=2){var v=u[n],g=u[n+1];v==="style"?od(o,g):v==="dangerouslySetInnerHTML"?ad(o,g):v==="children"?Fr(o,g):ki(o,v,g,p)}switch(s){case"input":Bn(o,l);break;case"textarea":ed(o,l);break;case"select":var x=o._wrapperState.wasMultiple;o._wrapperState.wasMultiple=!!l.multiple;var L=l.value;L!=null?Ha(o,!!l.multiple,L,!1):x!==!!l.multiple&&(l.defaultValue!=null?Ha(o,!!l.multiple,l.defaultValue,!0):Ha(o,!!l.multiple,l.multiple?[]:"",!1))}o[_r]=l}catch(A){oe(e,e.return,A)}}break;case 6:if(Je(t,e),nt(e),r&4){if(e.stateNode===null)throw Error(P(162));o=e.stateNode,l=e.memoizedProps;try{o.nodeValue=l}catch(A){oe(e,e.return,A)}}break;case 3:if(Je(t,e),nt(e),r&4&&a!==null&&a.memoizedState.isDehydrated)try{Or(t.containerInfo)}catch(A){oe(e,e.return,A)}break;case 4:Je(t,e),nt(e);break;case 13:Je(t,e),nt(e),o=e.child,o.flags&8192&&(l=o.memoizedState!==null,o.stateNode.isHidden=l,!l||o.alternate!==null&&o.alternate.memoizedState!==null||(ts=le())),r&4&&zu(e);break;case 22:if(v=a!==null&&a.memoizedState!==null,e.mode&1?(ke=(p=ke)||v,Je(t,e),ke=p):Je(t,e),nt(e),r&8192){if(p=e.memoizedState!==null,(e.stateNode.isHidden=p)&&!v&&(e.mode&1)!==0)for(D=e,v=e.child;v!==null;){for(g=D=v;D!==null;){switch(x=D,L=x.child,x.tag){case 0:case 11:case 14:case 15:Nr(4,x,x.return);break;case 1:Ua(x,x.return);var C=x.stateNode;if(typeof C.componentWillUnmount=="function"){r=x,a=x.return;try{t=r,C.props=t.memoizedProps,C.state=t.memoizedState,C.componentWillUnmount()}catch(A){oe(r,a,A)}}break;case 5:Ua(x,x.return);break;case 22:if(x.memoizedState!==null){ju(g);continue}}L!==null?(L.return=x,D=L):ju(g)}v=v.sibling}e:for(v=null,g=e;;){if(g.tag===5){if(v===null){v=g;try{o=g.stateNode,p?(l=o.style,typeof l.setProperty=="function"?l.setProperty("display","none","important"):l.display="none"):(s=g.stateNode,u=g.memoizedProps.style,n=u!=null&&u.hasOwnProperty("display")?u.display:null,s.style.display=rd("display",n))}catch(A){oe(e,e.return,A)}}}else if(g.tag===6){if(v===null)try{g.stateNode.nodeValue=p?"":g.memoizedProps}catch(A){oe(e,e.return,A)}}else if((g.tag!==22&&g.tag!==23||g.memoizedState===null||g===e)&&g.child!==null){g.child.return=g,g=g.child;continue}if(g===e)break e;for(;g.sibling===null;){if(g.return===null||g.return===e)break e;v===g&&(v=null),g=g.return}v===g&&(v=null),g.sibling.return=g.return,g=g.sibling}}break;case 19:Je(t,e),nt(e),r&4&&zu(e);break;case 21:break;default:Je(t,e),nt(e)}}function nt(e){var t=e.flags;if(t&2){try{e:{for(var a=e.return;a!==null;){if(Mf(a)){var r=a;break e}a=a.return}throw Error(P(160))}switch(r.tag){case 5:var o=r.stateNode;r.flags&32&&(Fr(o,""),r.flags&=-33);var l=Uu(e);hi(e,l,o);break;case 3:case 4:var n=r.stateNode.containerInfo,s=Uu(e);mi(e,s,n);break;default:throw Error(P(161))}}catch(u){oe(e,e.return,u)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Am(e,t,a){D=e,Ff(e,t,a)}function Ff(e,t,a){for(var r=(e.mode&1)!==0;D!==null;){var o=D,l=o.child;if(o.tag===22&&r){var n=o.memoizedState!==null||jo;if(!n){var s=o.alternate,u=s!==null&&s.memoizedState!==null||ke;s=jo;var p=ke;if(jo=n,(ke=u)&&!p)for(D=o;D!==null;)n=D,u=n.child,n.tag===22&&n.memoizedState!==null?_u(o):u!==null?(u.return=n,D=u):_u(o);for(;l!==null;)D=l,Ff(l,t,a),l=l.sibling;D=o,jo=s,ke=p}Hu(e,t,a)}else(o.subtreeFlags&8772)!==0&&l!==null?(l.return=o,D=l):Hu(e,t,a)}}function Hu(e){for(;D!==null;){var t=D;if((t.flags&8772)!==0){var a=t.alternate;try{if((t.flags&8772)!==0)switch(t.tag){case 0:case 11:case 15:ke||Dl(5,t);break;case 1:var r=t.stateNode;if(t.flags&4&&!ke)if(a===null)r.componentDidMount();else{var o=t.elementType===t.type?a.memoizedProps:Ye(t.type,a.memoizedProps);r.componentDidUpdate(o,a.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var l=t.updateQueue;l!==null&&bu(t,l,r);break;case 3:var n=t.updateQueue;if(n!==null){if(a=null,t.child!==null)switch(t.child.tag){case 5:a=t.child.stateNode;break;case 1:a=t.child.stateNode}bu(t,n,a)}break;case 5:var s=t.stateNode;if(a===null&&t.flags&4){a=s;var u=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":u.autoFocus&&a.focus();break;case"img":u.src&&(a.src=u.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var p=t.alternate;if(p!==null){var v=p.memoizedState;if(v!==null){var g=v.dehydrated;g!==null&&Or(g)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(P(163))}ke||t.flags&512&&pi(t)}catch(x){oe(t,t.return,x)}}if(t===e){D=null;break}if(a=t.sibling,a!==null){a.return=t.return,D=a;break}D=t.return}}function ju(e){for(;D!==null;){var t=D;if(t===e){D=null;break}var a=t.sibling;if(a!==null){a.return=t.return,D=a;break}D=t.return}}function _u(e){for(;D!==null;){var t=D;try{switch(t.tag){case 0:case 11:case 15:var a=t.return;try{Dl(4,t)}catch(u){oe(t,a,u)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount=="function"){var o=t.return;try{r.componentDidMount()}catch(u){oe(t,o,u)}}var l=t.return;try{pi(t)}catch(u){oe(t,l,u)}break;case 5:var n=t.return;try{pi(t)}catch(u){oe(t,n,u)}}}catch(u){oe(t,t.return,u)}if(t===e){D=null;break}var s=t.sibling;if(s!==null){s.return=t.return,D=s;break}D=t.return}}var Nm=Math.ceil,vl=St.ReactCurrentDispatcher,Zi=St.ReactCurrentOwner,$e=St.ReactCurrentBatchConfig,_=0,fe=null,ie=null,xe=0,Ee=0,za=Kt(0),ue=0,Kr=null,ha=0,Tl=0,es=0,Mr=null,Me=null,ts=0,Ya=1/0,xt=null,yl=!1,gi=null,_t=null,_o=!1,qt=null,wl=0,Dr=0,xi=null,Qo=-1,Jo=0;function Pe(){return(_&6)!==0?le():Qo!==-1?Qo:Qo=le()}function Wt(e){return(e.mode&1)===0?1:(_&2)!==0&&xe!==0?xe&-xe:cm.transition!==null?(Jo===0&&(Jo=gd()),Jo):(e=G,e!==0||(e=window.event,e=e===void 0?16:Id(e.type)),e)}function at(e,t,a,r){if(50<Dr)throw Dr=0,xi=null,Error(P(185));Xr(e,a,r),((_&2)===0||e!==fe)&&(e===fe&&((_&2)===0&&(Tl|=a),ue===4&&Bt(e,xe)),Be(e,r),a===1&&_===0&&(t.mode&1)===0&&(Ya=le()+500,Al&&Xt()))}function Be(e,t){var a=e.callbackNode;mp(e,t);var r=rl(e,e===fe?xe:0);if(r===0)a!==null&&Qs(a),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(a!=null&&Qs(a),t===1)e.tag===0?fm(Wu.bind(null,e)):_d(Wu.bind(null,e)),im(function(){(_&6)===0&&Xt()}),a=null;else{switch(xd(r)){case 1:a=Pi;break;case 4:a=md;break;case 16:a=al;break;case 536870912:a=hd;break;default:a=al}a=jf(a,Bf.bind(null,e))}e.callbackPriority=t,e.callbackNode=a}}function Bf(e,t){if(Qo=-1,Jo=0,(_&6)!==0)throw Error(P(327));var a=e.callbackNode;if(Ga()&&e.callbackNode!==a)return null;var r=rl(e,e===fe?xe:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||t)t=Ll(e,r);else{t=r;var o=_;_|=2;var l=qf();(fe!==e||xe!==t)&&(xt=null,Ya=le()+500,da(e,t));do try{Tm();break}catch(s){Ef(e,s)}while(!0);Hi(),vl.current=l,_=o,ie!==null?t=0:(fe=null,xe=0,t=ue)}if(t!==0){if(t===2&&(o=Vn(e),o!==0&&(r=o,t=vi(e,o))),t===1)throw a=Kr,da(e,0),Bt(e,r),Be(e,le()),a;if(t===6)Bt(e,r);else{if(o=e.current.alternate,(r&30)===0&&!Mm(o)&&(t=Ll(e,r),t===2&&(l=Vn(e),l!==0&&(r=l,t=vi(e,l))),t===1))throw a=Kr,da(e,0),Bt(e,r),Be(e,le()),a;switch(e.finishedWork=o,e.finishedLanes=r,t){case 0:case 1:throw Error(P(345));case 2:na(e,Me,xt);break;case 3:if(Bt(e,r),(r&130023424)===r&&(t=ts+500-le(),10<t)){if(rl(e,0)!==0)break;if(o=e.suspendedLanes,(o&r)!==r){Pe(),e.pingedLanes|=e.suspendedLanes&o;break}e.timeoutHandle=Yn(na.bind(null,e,Me,xt),t);break}na(e,Me,xt);break;case 4:if(Bt(e,r),(r&4194240)===r)break;for(t=e.eventTimes,o=-1;0<r;){var n=31-tt(r);l=1<<n,n=t[n],n>o&&(o=n),r&=~l}if(r=o,r=le()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*Nm(r/1960))-r,10<r){e.timeoutHandle=Yn(na.bind(null,e,Me,xt),r);break}na(e,Me,xt);break;case 5:na(e,Me,xt);break;default:throw Error(P(329))}}}return Be(e,le()),e.callbackNode===a?Bf.bind(null,e):null}function vi(e,t){var a=Mr;return e.current.memoizedState.isDehydrated&&(da(e,t).flags|=256),e=Ll(e,t),e!==2&&(t=Me,Me=a,t!==null&&yi(t)),e}function yi(e){Me===null?Me=e:Me.push.apply(Me,e)}function Mm(e){for(var t=e;;){if(t.flags&16384){var a=t.updateQueue;if(a!==null&&(a=a.stores,a!==null))for(var r=0;r<a.length;r++){var o=a[r],l=o.getSnapshot;o=o.value;try{if(!rt(l(),o))return!1}catch{return!1}}}if(a=t.child,t.subtreeFlags&16384&&a!==null)a.return=t,t=a;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Bt(e,t){for(t&=~es,t&=~Tl,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var a=31-tt(t),r=1<<a;e[a]=-1,t&=~r}}function Wu(e){if((_&6)!==0)throw Error(P(327));Ga();var t=rl(e,0);if((t&1)===0)return Be(e,le()),null;var a=Ll(e,t);if(e.tag!==0&&a===2){var r=Vn(e);r!==0&&(t=r,a=vi(e,r))}if(a===1)throw a=Kr,da(e,0),Bt(e,t),Be(e,le()),a;if(a===6)throw Error(P(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,na(e,Me,xt),Be(e,le()),null}function as(e,t){var a=_;_|=1;try{return e(t)}finally{_=a,_===0&&(Ya=le()+500,Al&&Xt())}}function ga(e){qt!==null&&qt.tag===0&&(_&6)===0&&Ga();var t=_;_|=1;var a=$e.transition,r=G;try{if($e.transition=null,G=1,e)return e()}finally{G=r,$e.transition=a,_=t,(_&6)===0&&Xt()}}function rs(){Ee=za.current,Y(za)}function da(e,t){e.finishedWork=null,e.finishedLanes=0;var a=e.timeoutHandle;if(a!==-1&&(e.timeoutHandle=-1,nm(a)),ie!==null)for(a=ie.return;a!==null;){var r=a;switch(Oi(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&sl();break;case 3:Qa(),Y(Te),Y(Ie),$i();break;case 5:Gi(r);break;case 4:Qa();break;case 13:Y(te);break;case 19:Y(te);break;case 10:ji(r.type._context);break;case 22:case 23:rs()}a=a.return}if(fe=e,ie=e=Vt(e.current,null),xe=Ee=t,ue=0,Kr=null,es=Tl=ha=0,Me=Mr=null,sa!==null){for(t=0;t<sa.length;t++)if(a=sa[t],r=a.interleaved,r!==null){a.interleaved=null;var o=r.next,l=a.pending;if(l!==null){var n=l.next;l.next=o,r.next=n}a.pending=r}sa=null}return e}function Ef(e,t){do{var a=ie;try{if(Hi(),Ro.current=xl,gl){for(var r=ae.memoizedState;r!==null;){var o=r.queue;o!==null&&(o.pending=null),r=r.next}gl=!1}if(ma=0,de=se=ae=null,Ar=!1,Gr=0,Zi.current=null,a===null||a.return===null){ue=1,Kr=t,ie=null;break}e:{var l=e,n=a.return,s=a,u=t;if(t=xe,s.flags|=32768,u!==null&&typeof u=="object"&&typeof u.then=="function"){var p=u,v=s,g=v.tag;if((v.mode&1)===0&&(g===0||g===11||g===15)){var x=v.alternate;x?(v.updateQueue=x.updateQueue,v.memoizedState=x.memoizedState,v.lanes=x.lanes):(v.updateQueue=null,v.memoizedState=null)}var L=Mu(n);if(L!==null){L.flags&=-257,Du(L,n,s,l,t),L.mode&1&&Nu(l,p,t),t=L,u=p;var C=t.updateQueue;if(C===null){var A=new Set;A.add(u),t.updateQueue=A}else C.add(u);break e}else{if((t&1)===0){Nu(l,p,t),os();break e}u=Error(P(426))}}else if(Z&&s.mode&1){var E=Mu(n);if(E!==null){(E.flags&65536)===0&&(E.flags|=256),Du(E,n,s,l,t),Ui(Ja(u,s));break e}}l=u=Ja(u,s),ue!==4&&(ue=2),Mr===null?Mr=[l]:Mr.push(l),l=n;do{switch(l.tag){case 3:l.flags|=65536,t&=-t,l.lanes|=t;var m=vf(l,u,t);Iu(l,m);break e;case 1:s=u;var c=l.type,h=l.stateNode;if((l.flags&128)===0&&(typeof c.getDerivedStateFromError=="function"||h!==null&&typeof h.componentDidCatch=="function"&&(_t===null||!_t.has(h)))){l.flags|=65536,t&=-t,l.lanes|=t;var w=yf(l,s,t);Iu(l,w);break e}}l=l.return}while(l!==null)}Uf(a)}catch(N){t=N,ie===a&&a!==null&&(ie=a=a.return);continue}break}while(!0)}function qf(){var e=vl.current;return vl.current=xl,e===null?xl:e}function os(){(ue===0||ue===3||ue===2)&&(ue=4),fe===null||(ha&268435455)===0&&(Tl&268435455)===0||Bt(fe,xe)}function Ll(e,t){var a=_;_|=2;var r=qf();(fe!==e||xe!==t)&&(xt=null,da(e,t));do try{Dm();break}catch(o){Ef(e,o)}while(!0);if(Hi(),_=a,vl.current=r,ie!==null)throw Error(P(261));return fe=null,xe=0,ue}function Dm(){for(;ie!==null;)Of(ie)}function Tm(){for(;ie!==null&&!lp();)Of(ie)}function Of(e){var t=Hf(e.alternate,e,Ee);e.memoizedProps=e.pendingProps,t===null?Uf(e):ie=t,Zi.current=null}function Uf(e){var t=e;do{var a=t.alternate;if(e=t.return,(t.flags&32768)===0){if(a=bm(a,t,Ee),a!==null){ie=a;return}}else{if(a=Cm(a,t),a!==null){a.flags&=32767,ie=a;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ue=6,ie=null;return}}if(t=t.sibling,t!==null){ie=t;return}ie=t=e}while(t!==null);ue===0&&(ue=5)}function na(e,t,a){var r=G,o=$e.transition;try{$e.transition=null,G=1,Fm(e,t,a,r)}finally{$e.transition=o,G=r}return null}function Fm(e,t,a,r){do Ga();while(qt!==null);if((_&6)!==0)throw Error(P(327));a=e.finishedWork;var o=e.finishedLanes;if(a===null)return null;if(e.finishedWork=null,e.finishedLanes=0,a===e.current)throw Error(P(177));e.callbackNode=null,e.callbackPriority=0;var l=a.lanes|a.childLanes;if(hp(e,l),e===fe&&(ie=fe=null,xe=0),(a.subtreeFlags&2064)===0&&(a.flags&2064)===0||_o||(_o=!0,jf(al,function(){return Ga(),null})),l=(a.flags&15990)!==0,(a.subtreeFlags&15990)!==0||l){l=$e.transition,$e.transition=null;var n=G;G=1;var s=_;_|=4,Zi.current=null,Pm(e,a),Tf(a,e),tm(Qn),ol=!!Xn,Qn=Xn=null,e.current=a,Am(a,e,o),np(),_=s,G=n,$e.transition=l}else e.current=a;if(_o&&(_o=!1,qt=e,wl=o),l=e.pendingLanes,l===0&&(_t=null),up(a.stateNode,r),Be(e,le()),t!==null)for(r=e.onRecoverableError,a=0;a<t.length;a++)o=t[a],r(o.value,{componentStack:o.stack,digest:o.digest});if(yl)throw yl=!1,e=gi,gi=null,e;return(wl&1)!==0&&e.tag!==0&&Ga(),l=e.pendingLanes,(l&1)!==0?e===xi?Dr++:(Dr=0,xi=e):Dr=0,Xt(),null}function Ga(){if(qt!==null){var e=xd(wl),t=$e.transition,a=G;try{if($e.transition=null,G=16>e?16:e,qt===null)var r=!1;else{if(e=qt,qt=null,wl=0,(_&6)!==0)throw Error(P(331));var o=_;for(_|=4,D=e.current;D!==null;){var l=D,n=l.child;if((D.flags&16)!==0){var s=l.deletions;if(s!==null){for(var u=0;u<s.length;u++){var p=s[u];for(D=p;D!==null;){var v=D;switch(v.tag){case 0:case 11:case 15:Nr(8,v,l)}var g=v.child;if(g!==null)g.return=v,D=g;else for(;D!==null;){v=D;var x=v.sibling,L=v.return;if(Nf(v),v===p){D=null;break}if(x!==null){x.return=L,D=x;break}D=L}}}var C=l.alternate;if(C!==null){var A=C.child;if(A!==null){C.child=null;do{var E=A.sibling;A.sibling=null,A=E}while(A!==null)}}D=l}}if((l.subtreeFlags&2064)!==0&&n!==null)n.return=l,D=n;else e:for(;D!==null;){if(l=D,(l.flags&2048)!==0)switch(l.tag){case 0:case 11:case 15:Nr(9,l,l.return)}var m=l.sibling;if(m!==null){m.return=l.return,D=m;break e}D=l.return}}var c=e.current;for(D=c;D!==null;){n=D;var h=n.child;if((n.subtreeFlags&2064)!==0&&h!==null)h.return=n,D=h;else e:for(n=c;D!==null;){if(s=D,(s.flags&2048)!==0)try{switch(s.tag){case 0:case 11:case 15:Dl(9,s)}}catch(N){oe(s,s.return,N)}if(s===n){D=null;break e}var w=s.sibling;if(w!==null){w.return=s.return,D=w;break e}D=s.return}}if(_=o,Xt(),ut&&typeof ut.onPostCommitFiberRoot=="function")try{ut.onPostCommitFiberRoot(Il,e)}catch{}r=!0}return r}finally{G=a,$e.transition=t}}return!1}function Vu(e,t,a){t=Ja(a,t),t=vf(e,t,1),e=jt(e,t,1),t=Pe(),e!==null&&(Xr(e,1,t),Be(e,t))}function oe(e,t,a){if(e.tag===3)Vu(e,e,a);else for(;t!==null;){if(t.tag===3){Vu(t,e,a);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(_t===null||!_t.has(r))){e=Ja(a,e),e=yf(t,e,1),t=jt(t,e,1),e=Pe(),t!==null&&(Xr(t,1,e),Be(t,e));break}}t=t.return}}function Bm(e,t,a){var r=e.pingCache;r!==null&&r.delete(t),t=Pe(),e.pingedLanes|=e.suspendedLanes&a,fe===e&&(xe&a)===a&&(ue===4||ue===3&&(xe&130023424)===xe&&500>le()-ts?da(e,0):es|=a),Be(e,t)}function zf(e,t){t===0&&((e.mode&1)===0?t=1:(t=Ao,Ao<<=1,(Ao&130023424)===0&&(Ao=4194304)));var a=Pe();e=bt(e,t),e!==null&&(Xr(e,t,a),Be(e,a))}function Em(e){var t=e.memoizedState,a=0;t!==null&&(a=t.retryLane),zf(e,a)}function qm(e,t){var a=0;switch(e.tag){case 13:var r=e.stateNode,o=e.memoizedState;o!==null&&(a=o.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(P(314))}r!==null&&r.delete(t),zf(e,a)}var Hf;Hf=function(e,t,a){if(e!==null)if(e.memoizedProps!==t.pendingProps||Te.current)De=!0;else{if((e.lanes&a)===0&&(t.flags&128)===0)return De=!1,Im(e,t,a);De=(e.flags&131072)!==0}else De=!1,Z&&(t.flags&1048576)!==0&&Wd(t,fl,t.index);switch(t.lanes=0,t.tag){case 2:var r=t.type;Xo(e,t),e=t.pendingProps;var o=Ra(t,Ie.current);Va(t,a),o=Ki(null,t,r,e,o,a);var l=Xi();return t.flags|=1,typeof o=="object"&&o!==null&&typeof o.render=="function"&&o.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,Fe(r)?(l=!0,ul(t)):l=!1,t.memoizedState=o.state!==null&&o.state!==void 0?o.state:null,Wi(t),o.updater=Ml,t.stateNode=o,o._reactInternals=t,li(t,r,e,a),t=si(null,t,r,!0,l,a)):(t.tag=0,Z&&l&&qi(t),Se(null,t,o,a),t=t.child),t;case 16:r=t.elementType;e:{switch(Xo(e,t),e=t.pendingProps,o=r._init,r=o(r._payload),t.type=r,o=t.tag=Um(r),e=Ye(r,e),o){case 0:t=ii(null,t,r,e,a);break e;case 1:t=Bu(null,t,r,e,a);break e;case 11:t=Tu(null,t,r,e,a);break e;case 14:t=Fu(null,t,r,Ye(r.type,e),a);break e}throw Error(P(306,r,""))}return t;case 0:return r=t.type,o=t.pendingProps,o=t.elementType===r?o:Ye(r,o),ii(e,t,r,o,a);case 1:return r=t.type,o=t.pendingProps,o=t.elementType===r?o:Ye(r,o),Bu(e,t,r,o,a);case 3:e:{if(If(t),e===null)throw Error(P(387));r=t.pendingProps,l=t.memoizedState,o=l.element,Xd(e,t),ml(t,r,null,a);var n=t.memoizedState;if(r=n.element,l.isDehydrated)if(l={element:r,isDehydrated:!1,cache:n.cache,pendingSuspenseBoundaries:n.pendingSuspenseBoundaries,transitions:n.transitions},t.updateQueue.baseState=l,t.memoizedState=l,t.flags&256){o=Ja(Error(P(423)),t),t=Eu(e,t,r,a,o);break e}else if(r!==o){o=Ja(Error(P(424)),t),t=Eu(e,t,r,a,o);break e}else for(qe=Ht(t.stateNode.containerInfo.firstChild),Oe=t,Z=!0,et=null,a=Rd(t,null,r,a),t.child=a;a;)a.flags=a.flags&-3|4096,a=a.sibling;else{if(Ka(),r===o){t=Ct(e,t,a);break e}Se(e,t,r,a)}t=t.child}return t;case 5:return Qd(t),e===null&&ai(t),r=t.type,o=t.pendingProps,l=e!==null?e.memoizedProps:null,n=o.children,Jn(r,o)?n=null:l!==null&&Jn(r,l)&&(t.flags|=32),kf(e,t),Se(e,t,n,a),t.child;case 6:return e===null&&ai(t),null;case 13:return bf(e,t,a);case 4:return Vi(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=Xa(t,null,r,a):Se(e,t,r,a),t.child;case 11:return r=t.type,o=t.pendingProps,o=t.elementType===r?o:Ye(r,o),Tu(e,t,r,o,a);case 7:return Se(e,t,t.pendingProps,a),t.child;case 8:return Se(e,t,t.pendingProps.children,a),t.child;case 12:return Se(e,t,t.pendingProps.children,a),t.child;case 10:e:{if(r=t.type._context,o=t.pendingProps,l=t.memoizedProps,n=o.value,K(cl,r._currentValue),r._currentValue=n,l!==null)if(rt(l.value,n)){if(l.children===o.children&&!Te.current){t=Ct(e,t,a);break e}}else for(l=t.child,l!==null&&(l.return=t);l!==null;){var s=l.dependencies;if(s!==null){n=l.child;for(var u=s.firstContext;u!==null;){if(u.context===r){if(l.tag===1){u=Lt(-1,a&-a),u.tag=2;var p=l.updateQueue;if(p!==null){p=p.shared;var v=p.pending;v===null?u.next=u:(u.next=v.next,v.next=u),p.pending=u}}l.lanes|=a,u=l.alternate,u!==null&&(u.lanes|=a),ri(l.return,a,t),s.lanes|=a;break}u=u.next}}else if(l.tag===10)n=l.type===t.type?null:l.child;else if(l.tag===18){if(n=l.return,n===null)throw Error(P(341));n.lanes|=a,s=n.alternate,s!==null&&(s.lanes|=a),ri(n,a,t),n=l.sibling}else n=l.child;if(n!==null)n.return=l;else for(n=l;n!==null;){if(n===t){n=null;break}if(l=n.sibling,l!==null){l.return=n.return,n=l;break}n=n.return}l=n}Se(e,t,o.children,a),t=t.child}return t;case 9:return o=t.type,r=t.pendingProps.children,Va(t,a),o=Re(o),r=r(o),t.flags|=1,Se(e,t,r,a),t.child;case 14:return r=t.type,o=Ye(r,t.pendingProps),o=Ye(r.type,o),Fu(e,t,r,o,a);case 15:return wf(e,t,t.type,t.pendingProps,a);case 17:return r=t.type,o=t.pendingProps,o=t.elementType===r?o:Ye(r,o),Xo(e,t),t.tag=1,Fe(r)?(e=!0,ul(t)):e=!1,Va(t,a),xf(t,r,o),li(t,r,o,a),si(null,t,r,!0,e,a);case 19:return Cf(e,t,a);case 22:return Lf(e,t,a)}throw Error(P(156,t.tag))};function jf(e,t){return pd(e,t)}function Om(e,t,a,r){this.tag=e,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Ge(e,t,a,r){return new Om(e,t,a,r)}function ls(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Um(e){if(typeof e=="function")return ls(e)?1:0;if(e!=null){if(e=e.$$typeof,e===bi)return 11;if(e===Ci)return 14}return 2}function Vt(e,t){var a=e.alternate;return a===null?(a=Ge(e.tag,t,e.key,e.mode),a.elementType=e.elementType,a.type=e.type,a.stateNode=e.stateNode,a.alternate=e,e.alternate=a):(a.pendingProps=t,a.type=e.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=e.flags&14680064,a.childLanes=e.childLanes,a.lanes=e.lanes,a.child=e.child,a.memoizedProps=e.memoizedProps,a.memoizedState=e.memoizedState,a.updateQueue=e.updateQueue,t=e.dependencies,a.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},a.sibling=e.sibling,a.index=e.index,a.ref=e.ref,a}function Yo(e,t,a,r,o,l){var n=2;if(r=e,typeof e=="function")ls(e)&&(n=1);else if(typeof e=="string")n=5;else e:switch(e){case Na:return fa(a.children,o,l,t);case Ii:n=8,o|=8;break;case Nn:return e=Ge(12,a,t,o|2),e.elementType=Nn,e.lanes=l,e;case Mn:return e=Ge(13,a,t,o),e.elementType=Mn,e.lanes=l,e;case Dn:return e=Ge(19,a,t,o),e.elementType=Dn,e.lanes=l,e;case Qu:return Fl(a,o,l,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case Ku:n=10;break e;case Xu:n=9;break e;case bi:n=11;break e;case Ci:n=14;break e;case Dt:n=16,r=null;break e}throw Error(P(130,e==null?e:typeof e,""))}return t=Ge(n,a,t,o),t.elementType=e,t.type=r,t.lanes=l,t}function fa(e,t,a,r){return e=Ge(7,e,r,t),e.lanes=a,e}function Fl(e,t,a,r){return e=Ge(22,e,r,t),e.elementType=Qu,e.lanes=a,e.stateNode={isHidden:!1},e}function Sn(e,t,a){return e=Ge(6,e,null,t),e.lanes=a,e}function Pn(e,t,a){return t=Ge(4,e.children!==null?e.children:[],e.key,t),t.lanes=a,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function zm(e,t,a,r,o){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=dn(0),this.expirationTimes=dn(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=dn(0),this.identifierPrefix=r,this.onRecoverableError=o,this.mutableSourceEagerHydrationData=null}function ns(e,t,a,r,o,l,n,s,u){return e=new zm(e,t,a,s,u),t===1?(t=1,l===!0&&(t|=8)):t=0,l=Ge(3,null,null,t),e.current=l,l.stateNode=e,l.memoizedState={element:r,isDehydrated:a,cache:null,transitions:null,pendingSuspenseBoundaries:null},Wi(l),e}function Hm(e,t,a){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Aa,key:r==null?null:""+r,children:e,containerInfo:t,implementation:a}}function _f(e){if(!e)return $t;e=e._reactInternals;e:{if(va(e)!==e||e.tag!==1)throw Error(P(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(Fe(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(P(171))}if(e.tag===1){var a=e.type;if(Fe(a))return jd(e,a,t)}return t}function Wf(e,t,a,r,o,l,n,s,u){return e=ns(a,r,!0,e,o,l,n,s,u),e.context=_f(null),a=e.current,r=Pe(),o=Wt(a),l=Lt(r,o),l.callback=t??null,jt(a,l,o),e.current.lanes=o,Xr(e,o,r),Be(e,r),e}function Bl(e,t,a,r){var o=t.current,l=Pe(),n=Wt(o);return a=_f(a),t.context===null?t.context=a:t.pendingContext=a,t=Lt(l,n),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=jt(o,t,n),e!==null&&(at(e,o,n,l),$o(e,o,n)),n}function kl(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Gu(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var a=e.retryLane;e.retryLane=a!==0&&a<t?a:t}}function is(e,t){Gu(e,t),(e=e.alternate)&&Gu(e,t)}function jm(){return null}var Vf=typeof reportError=="function"?reportError:function(e){console.error(e)};function ss(e){this._internalRoot=e}El.prototype.render=ss.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(P(409));Bl(e,t,null,null)};El.prototype.unmount=ss.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;ga(function(){Bl(null,e,null,null)}),t[It]=null}};function El(e){this._internalRoot=e}El.prototype.unstable_scheduleHydration=function(e){if(e){var t=wd();e={blockedOn:null,target:e,priority:t};for(var a=0;a<Ft.length&&t!==0&&t<Ft[a].priority;a++);Ft.splice(a,0,e),a===0&&kd(e)}};function us(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function ql(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function $u(){}function _m(e,t,a,r,o){if(o){if(typeof r=="function"){var l=r;r=function(){var p=kl(n);l.call(p)}}var n=Wf(t,r,e,0,null,!1,!1,"",$u);return e._reactRootContainer=n,e[It]=n.current,Hr(e.nodeType===8?e.parentNode:e),ga(),n}for(;o=e.lastChild;)e.removeChild(o);if(typeof r=="function"){var s=r;r=function(){var p=kl(u);s.call(p)}}var u=ns(e,0,!1,null,null,!1,!1,"",$u);return e._reactRootContainer=u,e[It]=u.current,Hr(e.nodeType===8?e.parentNode:e),ga(function(){Bl(t,u,a,r)}),u}function Ol(e,t,a,r,o){var l=a._reactRootContainer;if(l){var n=l;if(typeof o=="function"){var s=o;o=function(){var u=kl(n);s.call(u)}}Bl(t,n,e,o)}else n=_m(a,t,e,o,r);return kl(n)}vd=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var a=Lr(t.pendingLanes);a!==0&&(Ai(t,a|1),Be(t,le()),(_&6)===0&&(Ya=le()+500,Xt()))}break;case 13:ga(function(){var r=bt(e,1);if(r!==null){var o=Pe();at(r,e,1,o)}}),is(e,1)}};Ni=function(e){if(e.tag===13){var t=bt(e,134217728);if(t!==null){var a=Pe();at(t,e,134217728,a)}is(e,134217728)}};yd=function(e){if(e.tag===13){var t=Wt(e),a=bt(e,t);if(a!==null){var r=Pe();at(a,e,t,r)}is(e,t)}};wd=function(){return G};Ld=function(e,t){var a=G;try{return G=e,t()}finally{G=a}};jn=function(e,t,a){switch(t){case"input":if(Bn(e,a),t=a.name,a.type==="radio"&&t!=null){for(a=e;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<a.length;t++){var r=a[t];if(r!==e&&r.form===e.form){var o=Pl(r);if(!o)throw Error(P(90));Yu(r),Bn(r,o)}}}break;case"textarea":ed(e,a);break;case"select":t=a.value,t!=null&&Ha(e,!!a.multiple,t,!1)}};id=as;sd=ga;var Wm={usingClientEntryPoint:!1,Events:[Jr,Fa,Pl,ld,nd,as]},xr={findFiberByHostInstance:ia,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Vm={bundleType:xr.bundleType,version:xr.version,rendererPackageName:xr.rendererPackageName,rendererConfig:xr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:St.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=fd(e),e===null?null:e.stateNode},findFiberByHostInstance:xr.findFiberByHostInstance||jm,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(vr=__REACT_DEVTOOLS_GLOBAL_HOOK__,!vr.isDisabled&&vr.supportsFiber))try{Il=vr.inject(Vm),ut=vr}catch{}var vr;He.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Wm;He.createPortal=function(e,t){var a=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!us(t))throw Error(P(200));return Hm(e,t,null,a)};He.createRoot=function(e,t){if(!us(e))throw Error(P(299));var a=!1,r="",o=Vf;return t!=null&&(t.unstable_strictMode===!0&&(a=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),t=ns(e,1,!1,null,null,a,!1,r,o),e[It]=t.current,Hr(e.nodeType===8?e.parentNode:e),new ss(t)};He.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(P(188)):(e=Object.keys(e).join(","),Error(P(268,e)));return e=fd(t),e=e===null?null:e.stateNode,e};He.flushSync=function(e){return ga(e)};He.hydrate=function(e,t,a){if(!ql(t))throw Error(P(200));return Ol(null,e,t,!0,a)};He.hydrateRoot=function(e,t,a){if(!us(e))throw Error(P(405));var r=a!=null&&a.hydratedSources||null,o=!1,l="",n=Vf;if(a!=null&&(a.unstable_strictMode===!0&&(o=!0),a.identifierPrefix!==void 0&&(l=a.identifierPrefix),a.onRecoverableError!==void 0&&(n=a.onRecoverableError)),t=Wf(t,null,e,1,a??null,o,!1,l,n),e[It]=t.current,Hr(e),r)for(e=0;e<r.length;e++)a=r[e],o=a._getVersion,o=o(a._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[a,o]:t.mutableSourceEagerHydrationData.push(a,o);return new El(t)};He.render=function(e,t,a){if(!ql(t))throw Error(P(200));return Ol(null,e,t,!1,a)};He.unmountComponentAtNode=function(e){if(!ql(e))throw Error(P(40));return e._reactRootContainer?(ga(function(){Ol(null,null,e,!1,function(){e._reactRootContainer=null,e[It]=null})}),!0):!1};He.unstable_batchedUpdates=as;He.unstable_renderSubtreeIntoContainer=function(e,t,a,r){if(!ql(a))throw Error(P(200));if(e==null||e._reactInternals===void 0)throw Error(P(38));return Ol(e,t,a,!1,r)};He.version="18.3.1-next-f1338f8080-20240426"});var Kf=ra((uh,Rf)=>{"use strict";function $f(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE($f)}catch(e){console.error(e)}}$f(),Rf.exports=Gf()});var Qf=ra(ds=>{"use strict";var Xf=Kf();ds.createRoot=Xf.createRoot,ds.hydrateRoot=Xf.hydrateRoot;var dh});var X=At(gt(),1),ms=At(Qf(),1);var i=At(gt(),1);var zl=At(gt());var Jf=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Ul=(...e)=>e.filter((t,a,r)=>!!t&&t.trim()!==""&&r.indexOf(t)===a).join(" ").trim();var Zr=At(gt());var Yf={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Zf=(0,Zr.forwardRef)(({color:e="currentColor",size:t=24,strokeWidth:a=2,absoluteStrokeWidth:r,className:o="",children:l,iconNode:n,...s},u)=>(0,Zr.createElement)("svg",{ref:u,...Yf,width:t,height:t,stroke:e,strokeWidth:r?Number(a)*24/Number(t):a,className:Ul("lucide",o),...s},[...n.map(([p,v])=>(0,Zr.createElement)(p,v)),...Array.isArray(l)?l:[l]]));var F=(e,t)=>{let a=(0,zl.forwardRef)(({className:r,...o},l)=>(0,zl.createElement)(Zf,{ref:l,iconNode:t,className:Ul(`lucide-${Jf(e)}`,r),...o}));return a.displayName=`${e}`,a};var eo=F("ArrowRight",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);var to=F("Award",[["path",{d:"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",key:"1yiouv"}],["circle",{cx:"12",cy:"8",r:"6",key:"1vp47v"}]]);var ao=F("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);var Qt=F("CircleCheck",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var ya=F("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);var Jt=F("CodeXml",[["path",{d:"m18 16 4-4-4-4",key:"1inbqp"}],["path",{d:"m6 8-4 4 4 4",key:"15zrgr"}],["path",{d:"m14.5 4-5 16",key:"e7oirm"}]]);var tr=F("ExternalLink",[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]);var ro=F("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);var wa=F("FileUser",[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M15 18a3 3 0 1 0-6 0",key:"16awa0"}],["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z",key:"1mlx9k"}],["circle",{cx:"12",cy:"13",r:"2",key:"1c1ljs"}]]);var oo=F("Github",[["path",{d:"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4",key:"tonef"}],["path",{d:"M9 18c-4.51 2-5-2-7-2",key:"9comsn"}]]);var La=F("GraduationCap",[["path",{d:"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z",key:"j76jl0"}],["path",{d:"M22 10v6",key:"1lu8f3"}],["path",{d:"M6 12.5V16a6 3 0 0 0 12 0v-3.5",key:"1r8lef"}]]);var lo=F("Image",[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2",key:"1m3agn"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}]]);var no=F("IndianRupee",[["path",{d:"M6 3h12",key:"ggurg9"}],["path",{d:"M6 8h12",key:"6g4wlu"}],["path",{d:"m6 13 8.5 8",key:"u1kupk"}],["path",{d:"M6 13h3",key:"wdp6ag"}],["path",{d:"M9 13c6.667 0 6.667-10 0-10",key:"1nkvk2"}]]);var ft=F("Layers",[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]]);var io=F("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);var so=F("MessagesSquare",[["path",{d:"M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z",key:"p1xzt8"}],["path",{d:"M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1",key:"1cx29u"}]]);var ct=F("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);var uo=F("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);var fo=F("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);var Yt=F("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var Zt=F("ShoppingBag",[["path",{d:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z",key:"hou9p0"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M16 10a4 4 0 0 1-8 0",key:"1ltviw"}]]);var co=F("Star",[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",key:"r04s7s"}]]);var ar=F("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);var po=F("Upload",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"17 8 12 3 7 8",key:"t8dd8p"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15",key:"widbto"}]]);var mo=F("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);function ec(e=0,t=.05){let a=Math.max(0,Math.round(Number(e)||0)),r=Math.round(a*t);return{gross:a,fee:r,net:a-r,feePercent:Math.round(t*100)}}function fs(e=0,t=.05){let a=Math.max(0,Math.round(Number(e)||0)),r=Math.round(a*.3),o=Math.round(a*.4),l=a-r-o,n=Math.round(a*t),s=a-n;return{total:a,deposit:r,staging:o,handover:l,fee:n,feePercent:Math.round(t*100),makerNet:s,gates:[{id:"deposit",step:1,pct:30,amount:r,label:"Commitment deposit",heldBy:"Neutral escrow (maker gets ₹0 upfront)",unlockRule:"Quote accepted & signed brief locked"},{id:"staging",step:2,pct:40,amount:o,label:"Watermarked preview",heldBy:"Neutral escrow (source repo stays private)",unlockRule:"Live demo tested on mobile & desktop (2 revisions included)"},{id:"handover",step:3,pct:30,amount:l,label:"Final clean handover",heldBy:"Released atomically with GitHub transfer",unlockRule:"Clean repo, docs & live deployment verified"}]}}var ce=At(gt(),1);function pt({open:e,onClose:t,title:a,description:r,children:o,variant:l="center",isDirty:n=!1,wide:s=!1}){let u=(0,ce.useRef)(null),p=(0,ce.useRef)(null),v=(0,ce.useId)(),g=()=>{n&&!window.confirm("You have unsaved changes. Discard them and close?")||t()};return(0,ce.useEffect)(()=>{if(!e)return;p.current=document.activeElement;let L=document.body.style.overflow;document.body.style.overflow="hidden";let C=A=>{A.key==="Escape"&&(A.preventDefault(),g())};return window.addEventListener("keydown",C),window.setTimeout(()=>u.current?.focus(),0),()=>{document.body.style.overflow=L,window.removeEventListener("keydown",C),p.current?.focus?.()}},[e,n]),e?ce.default.createElement("div",{className:"fixed inset-0 z-50 flex",role:"presentation",onMouseDown:L=>{L.target===L.currentTarget&&g()}},ce.default.createElement("div",{className:"fixed inset-0 bg-obsidian/50 backdrop-blur-[2px]","aria-hidden":"true",onClick:g}),ce.default.createElement("div",{role:"dialog","aria-modal":"true","aria-labelledby":v,className:l==="drawer"?`relative z-10 ml-auto h-full w-full ${s?"max-w-2xl":"max-w-lg"} bg-surface border-l border-line shadow-drawer flex flex-col pb-safe`:`relative z-10 m-auto w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] ${s?"max-w-3xl":"max-w-xl"} max-h-[92dvh] bg-surface border border-line rounded-xl shadow-sheet flex flex-col`},ce.default.createElement("div",{className:"flex items-start justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-line"},ce.default.createElement("div",{className:"min-w-0"},ce.default.createElement("h2",{id:v,className:"font-editorial text-xl sm:text-2xl text-ink leading-tight break-words"},a),r&&ce.default.createElement("p",{className:"mt-1 text-xs sm:text-sm text-ink-secondary"},r)),ce.default.createElement("button",{ref:u,type:"button",onClick:g,"aria-label":`Close ${a}`,className:"w-11 h-11 -mr-2 -mt-1 rounded-md flex items-center justify-center text-ink-secondary hover:bg-muted hover:text-ink shrink-0"},ce.default.createElement(mo,{className:"w-5 h-5"}))),ce.default.createElement("div",{className:"flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 pb-safe"},o))):null}var Ne=e=>`₹${Math.round(Number(e)||0).toLocaleString("en-IN")}`,tc={"deposit-pending":{label:"Awaiting 30% Deposit",tone:"bg-brass-tint text-brass border-brass/30",step:1},"deposit-locked":{label:"30% Locked — Building",tone:"bg-pine-tint text-pine border-pine-border",step:2},"staging-review":{label:"Watermarked Demo Ready",tone:"bg-gold-soft text-gold-deep border-gold/40",step:2},completed:{label:"Handover Complete",tone:"bg-verified-tint text-verified border-verified-border",step:3},disputed:{label:"Disputed · demo paused",tone:"bg-crimson-tint text-crimson border-crimson-border",step:2}};function Gm(e,t=4){let a=Array.from(e||[]).slice(0,t);return Promise.all(a.map(r=>new Promise(o=>{let l=new FileReader;l.onload=()=>o({id:`up-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,label:r.name.replace(/\.[^/.]+$/,""),url:String(l.result||"")}),l.onerror=()=>o(null),l.readAsDataURL(r)}))).then(r=>r.filter(Boolean))}var Hl=e=>/^https?:\/\/[^\s/]+/i.test(e)?e:void 0,ac=e=>new Date(Date.now()+e*864e5).toISOString().slice(0,10),oc=["portfolio","final-year","market","escrow"],rc=()=>oc.includes(location.hash.slice(1))?location.hash.slice(1):"portfolio";function lc({workspace:e,Catalog:t,image:a=o=>o,controls:r}){let{candidate:o,portfolioBriefs:l,setPortfolioBriefs:n,verifiedMakers:s,finalYearTracks:u,teamRequests:p,setTeamRequests:v,escrowOrders:g,setEscrowOrders:x,showToast:L}=e,[C,A]=(0,i.useState)(t?rc:"portfolio"),[E,m]=(0,i.useState)(0),c=i.default.useRef(null),h=()=>requestAnimationFrame(()=>c.current?.scrollIntoView({block:"start"}));function w(d){d!=="market"&&m(0),A(d),t&&location.hash!=="#"+d&&history.pushState(null,"","#"+d),h()}i.default.useEffect(()=>{if(!t)return;let d=()=>{location.hash&&!oc.includes(location.hash.slice(1))||(A(rc()),m(0),location.hash&&h())};return d(),window.addEventListener("hashchange",d),()=>window.removeEventListener("hashchange",d)},[t]);function N(d){x(k=>[{id:"esc-"+Date.now(),kind:d.type==="service"?"Student service":"Project kit",title:d.title,counterparty:d.seller,totalInr:d.priceInr,stage:"deposit-pending",stagingUrl:"Waiting for demo",updatedAt:"Just now"},...k]),ht(d.priceInr),w("escrow"),L("Demo order added to Payment Protect.")}let[S,M]=(0,i.useState)("tracks"),[T,O]=(0,i.useState)("All"),[B,pe]=(0,i.useState)(!1),[H,b]=(0,i.useState)({studentName:o.fullName||"",college:o.education?.[0]?.institution||"",targetRole:o.headline||"",styleVibe:"Calm editorial with clear project case studies",budgetBand:"₹1,800 – ₹3,000",deadline:ac(21),resumeFileName:"",resumeSummary:o.summary||"",githubInput:o.links?.github||"",achievementImages:[],projectImages:[],photosCount:1}),[j,W]=(0,i.useState)(null),$=(0,i.useMemo)(()=>l.find(d=>d.id===j)||null,[l,j]),[ka,Pt]=(0,i.useState)(null),[ne,mt]=(0,i.useState)({makerId:s[0]?.id||"mkr-arun",priceInr:2300,deliveryDays:4,pastWorkUrl:s[0]?.verifiedLinks?.[0]||"",deliverables:"Custom responsive portfolio, achievement gallery, project writeups, GitHub Pages deploy & 2 revisions.",note:""}),[je,be]=(0,i.useState)(null),[ee,me]=(0,i.useState)({teamName:"",college:o.education?.[0]?.institution||"",department:"Data Science",teamSize:4,publicationTarget:"IEEE / Scopus Ready",deadline:ac(90),customTitle:"",requirements:""}),[ea,ht]=(0,i.useState)(2500),ta=(0,i.useMemo)(()=>fs(ea,.05),[ea]),_l=(0,i.useMemo)(()=>["All",...new Set(u.map(d=>d.domain))],[u]),Wl=(0,i.useMemo)(()=>T==="All"?u:u.filter(d=>d.domain===T),[u,T]),lr=async(d,k)=>{let q=Array.from(k).slice(0,3);if(q.some(Q=>Q.size>2*1024*1024||!/^image\/(png|jpeg|webp|gif)$/i.test(Q.type))){L("Use PNG, JPEG, WebP or GIF images up to 2 MB each.");return}let z=await Gm(q,3);z.length&&(b(Q=>({...Q,[d]:[...Q[d],...z].slice(0,6)})),L(`Attached ${z.length} local preview ${z.length===1?"image":"images"}`))},I=d=>{d.preventDefault();let k=H.githubInput.split(/[\n,]+/).map(z=>z.trim()).filter(Boolean);if(!H.studentName.trim()||!H.college.trim()||!H.targetRole.trim())return L("Enter your name, college and target role.");if(k.some(z=>!Hl(z)))return L("Enter complete project links beginning with https://");let q={id:`brf-${Date.now()}`,studentName:H.studentName.trim(),college:H.college.trim()||"Indian University",targetRole:H.targetRole.trim(),styleVibe:H.styleVibe.trim(),budgetBand:H.budgetBand,deadline:H.deadline,status:"open",resumeFileName:H.resumeFileName.trim()||"No résumé attached",resumeSummary:H.resumeSummary.trim(),photosCount:Number(H.photosCount)||1,achievementImages:H.achievementImages,projectImages:H.projectImages,githubLinks:k,createdAt:"Just now",quotes:[]};n(z=>[q,...z]),b(z=>({...z,achievementImages:[],projectImages:[],resumeFileName:"",githubInput:"",resumeSummary:""})),pe(!1),W(q.id),L("Brief saved here. Add a sample maker quote to compare offers.")},V=d=>{d.preventDefault();let k=s.find(z=>z.id===ne.makerId)||s[0];if(ne.pastWorkUrl&&!Hl(ne.pastWorkUrl.trim()))return L("Enter a valid web link for past work.");let q={id:`q-${Date.now()}`,makerId:k.id,makerName:k.name,makerCollege:k.college,completedBuilds:k.completedBuilds,rating:k.rating,priceInr:Number(ne.priceInr)||2e3,deliveryDays:Number(ne.deliveryDays)||4,pastWorkUrl:ne.pastWorkUrl.trim()||k.verifiedLinks[0],deliverables:ne.deliverables.trim(),note:ne.note.trim()||"Available to start immediately upon escrow deposit lock."};n(z=>z.map(Q=>Q.id===ka?{...Q,status:"quoting",quotes:[q,...Q.quotes]}:Q)),Pt(null),W(ka),L(`Quote of ${Ne(q.priceInr)} submitted by ${k.name}`)},he=(d,k)=>{let q={id:`esc-${Date.now()}`,kind:"Portfolio Commission",title:`Portfolio for ${d.studentName} (${d.targetRole})`,counterparty:`${k.makerName} (Verified Qualifier)`,totalInr:k.priceInr,stage:"deposit-pending",stagingUrl:"Locked until maker uploads live watermarked staging URL",updatedAt:new Date().toLocaleDateString("en-IN")};x(z=>[q,...z]),n(z=>z.map(Q=>Q.id===d.id?{...Q,status:"escrow-locked"}:Q)),ht(k.priceInr),W(null),w("escrow"),L(`Accepted ${k.makerName}'s quote — try the 30% deposit demo`)},nr=(d,k=null)=>{d.preventDefault();let q=!!k,z=q?k.title:ee.customTitle.trim()||"Custom B.Tech Final-Year Project",Q={id:`req-${Date.now()}`,teamName:ee.teamName.trim()||"Student Team",college:ee.college.trim()||"Indian Engineering College",department:ee.department,teamSize:Number(ee.teamSize)||4,trackType:q?"Existing Track":"Custom Requirement",title:z,publicationTarget:q?k.publicationTarget:ee.publicationTarget,deadline:ee.deadline,requirements:ee.requirements.trim()||"Full build guidance, evaluation results, documentation & viva prep.",status:"awaiting-quote",createdAt:"Just now",constructorQuote:null};v(Vl=>[Q,...Vl]),be(null),me(Vl=>({...Vl,customTitle:"",requirements:""})),L("Request sent to the Project Constructor Team (demo)")},aa=d=>{v(k=>k.map(q=>{if(q.id!==d)return q;let z=q.trackType==="Existing Track"?11500:14500;return{...q,status:"quoted",constructorQuote:{architect:"Koluvu Constructor Team (Assigned Lead)",priceInr:z,durationWeeks:q.trackType==="Existing Track"?7:9,breakdown:[{item:"Problem scoping, architecture & dataset baseline",amount:Math.round(z*.3)},{item:"Core implementation, evaluation & interactive demo UI",amount:Math.round(z*.4)},{item:"Paper figures, reproducibility docs & 3 viva sessions",amount:z-Math.round(z*.3)-Math.round(z*.4)}],note:"Quote covers guided mentorship so every teammate can explain and defend each module during review & viva."}}})),L("Constructor Team sent an itemized quote (demo)")},Ia=d=>{let k=d.constructorQuote;if(!k)return;let q={id:`esc-${Date.now()}`,kind:"B.Tech Final-Year Build",title:`${d.teamName} — ${d.title}`,counterparty:k.architect,totalInr:k.priceInr,stage:"deposit-pending",stagingUrl:"Locked until Sprint 2 live demo link is posted",updatedAt:new Date().toLocaleDateString("en-IN")};x(z=>[q,...z]),v(z=>z.map(Q=>Q.id===d.id?{...Q,status:"in-progress"}:Q)),ht(k.priceInr),w("escrow"),L("Quote accepted — team project moved to Split-Trust Escrow")},ba=(d,k,q)=>{x(z=>z.map(Q=>Q.id===d?{...Q,stage:k,updatedAt:"Just now",stagingUrl:k==="staging-review"?"Sample preview ready for review":Q.stagingUrl}:Q)),L(q)};return i.default.createElement("div",{className:"bg-canvas min-h-screen"},i.default.createElement("section",{className:"studio-hero bg-obsidian text-white border-b border-obsidian-line"},i.default.createElement("div",{className:t?"studio-lead":"max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-10 grid lg:grid-cols-12 gap-8 items-center"},i.default.createElement("div",{className:t?"studio-copy":"lg:col-span-7 space-y-4"},i.default.createElement("p",{className:"studio-label text-xs font-metric text-moss uppercase tracking-widest"},"Koluvu Student Studio"),i.default.createElement("h1",{className:"font-editorial text-4xl sm:text-5xl text-white leading-[1.06]"},"Build a portfolio.",i.default.createElement("br",null),"Sell your student work."),i.default.createElement("p",{className:t?"studio-intro":"text-sm sm:text-base text-white/80 max-w-[55ch] leading-relaxed"},"Compare portfolio quotes, plan a B.Tech project with your team or sell a project kit to other students."),i.default.createElement("div",{className:"studio-actions flex flex-wrap gap-3 pt-1"},t&&i.default.createElement("button",{type:"button",onClick:()=>{m(d=>d+1),w("market")},className:"min-h-[42px] px-5 rounded-md bg-moss text-obsidian text-sm font-semibold hover:bg-moss-hover"},"Sell your work"),i.default.createElement("button",{type:"button",onClick:()=>{w("portfolio"),pe(!0)},className:"min-h-[42px] px-5 rounded-md border border-white/30 text-white text-sm font-semibold hover:bg-white/10 inline-flex items-center gap-1.5"},i.default.createElement(ct,{className:"w-4 h-4"}),"Drop a portfolio brief"),i.default.createElement("button",{type:"button",onClick:()=>{w("final-year"),M("custom")},className:"min-h-[42px] px-5 rounded-md border border-white/25 text-white text-sm font-medium hover:bg-white/10"},"Request final-year build")),i.default.createElement("p",{className:"studio-disclaimer text-xs text-white/75 leading-relaxed"},"Sample makers and orders. Payments are simulated in this browser."),r),i.default.createElement("div",{className:t?"studio-visual":"hidden lg:block lg:col-span-5"},i.default.createElement("div",{className:"rounded-xl overflow-hidden border border-white/15 aspect-[16/10] bg-obsidian-soft"},i.default.createElement("img",{src:a("./images/market-studio.jpg"),alt:"University engineering desks in a bright modern Indian lab",className:"w-full h-full object-cover"}))))),i.default.createElement("div",{className:t?"studio-content pt-5 pb-10 space-y-8":"max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-10 space-y-8"},i.default.createElement("div",{ref:c,className:"studio-tabs grid grid-cols-2 lg:grid-cols-4 gap-1 border-b border-line scroll-mt-24",role:"tablist","aria-label":"Student Studio"},[{id:"portfolio",label:"Portfolio Studio",icon:wa},{id:"final-year",label:"B.Tech Projects",icon:La},...t?[{id:"market",label:"Buy & Sell",icon:Zt}]:[],{id:"escrow",label:"Payment Protect",icon:Yt}].map(d=>i.default.createElement("button",{key:d.id,type:"button",role:"tab","aria-selected":C===d.id,onClick:()=>w(d.id),className:`min-h-[50px] px-1 text-xs sm:text-base font-medium border-b-2 inline-flex justify-center items-center gap-1.5 transition-colors ${C===d.id?"border-pine bg-pine-tint text-pine font-semibold":"border-transparent text-ink-secondary hover:text-ink"}`},i.default.createElement(d.icon,{className:"w-4 h-4 shrink-0"}),d.label))),t&&C==="market"&&i.default.createElement(t,{key:E,workspace:e,image:a,book:N,startSelling:E>0}),C==="portfolio"&&i.default.createElement("div",{className:"tab-panel space-y-10"},i.default.createElement("div",{className:"grid md:grid-cols-3 gap-4"},[{step:"01",title:"Share your work",body:"Add a résumé summary, photos, screenshots and GitHub links to a portfolio brief."},{step:"02",title:"Compare maker quotes",body:"Check work samples and compare each maker’s price, delivery date and scope."},{step:"03",title:"Track each milestone",body:"Choose a quote and try the 30/40/30 split in Payment Protect, from deposit to handover."}].map(d=>i.default.createElement("div",{key:d.step,className:"bg-surface border border-line rounded-xl p-5 space-y-1.5"},i.default.createElement("span",{className:"font-metric text-xs font-semibold text-pine"},d.step),i.default.createElement("h2",{className:"font-editorial text-xl text-ink"},d.title),i.default.createElement("p",{className:"text-sm text-ink-secondary leading-relaxed"},d.body)))),i.default.createElement("div",{className:"grid lg:grid-cols-12 gap-8 items-start"},i.default.createElement("div",{className:"lg:col-span-8 space-y-4"},i.default.createElement("div",{className:"flex flex-wrap items-center justify-between gap-3"},i.default.createElement("div",null,i.default.createElement("h2",{className:"font-editorial text-3xl text-ink"},"Student portfolio briefs"),i.default.createElement("p",{className:"text-sm text-ink-secondary"},"Open a brief to review its attachments and compare quotes.")),i.default.createElement("button",{type:"button",onClick:()=>pe(!0),className:"min-h-[40px] px-4 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover inline-flex items-center gap-1.5"},i.default.createElement(po,{className:"w-4 h-4"}),"Drop your brief")),i.default.createElement("div",{className:"space-y-4"},l.map(d=>i.default.createElement("article",{key:d.id,className:"bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4"},i.default.createElement("div",{className:"flex flex-wrap items-start justify-between gap-3"},i.default.createElement("div",{className:"space-y-1"},i.default.createElement("div",{className:"flex flex-wrap items-center gap-2"},i.default.createElement("h3",{className:"text-base font-semibold text-ink"},d.studentName),i.default.createElement("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-medium border ${d.status==="escrow-locked"?"bg-verified-tint text-verified border-verified-border":"bg-pine-tint text-pine border-pine-border"}`},d.status==="escrow-locked"?"Quote accepted":`${d.quotes.length} ${d.quotes.length===1?"quote":"quotes"}`)),i.default.createElement("p",{className:"text-xs text-ink-secondary"},d.college," · Target: ",d.targetRole," · Posted ",d.createdAt)),i.default.createElement("div",{className:"text-right"},i.default.createElement("p",{className:"font-metric text-sm font-semibold text-ink"},d.budgetBand),i.default.createElement("p",{className:"text-[11px] text-ink-tertiary"},"Due ",d.deadline))),i.default.createElement("p",{className:"text-sm text-ink-secondary leading-relaxed"},d.resumeSummary),i.default.createElement("div",{className:"flex flex-wrap gap-2 text-xs"},i.default.createElement("span",{className:"px-2.5 py-1 rounded-md bg-canvas border border-line text-ink-secondary"},"Resume: ",i.default.createElement("strong",{className:"text-ink"},d.resumeFileName)),i.default.createElement("span",{className:"px-2.5 py-1 rounded-md bg-canvas border border-line text-ink-secondary inline-flex items-center gap-1"},i.default.createElement(lo,{className:"w-3.5 h-3.5 text-pine"}),d.photosCount," profile · ",d.achievementImages.length," achievement · ",d.projectImages.length," project pics"),i.default.createElement("span",{className:"px-2.5 py-1 rounded-md bg-canvas border border-line text-ink-secondary inline-flex items-center gap-1"},i.default.createElement(oo,{className:"w-3.5 h-3.5 text-pine"}),d.githubLinks.length," GitHub repos")),i.default.createElement("div",{className:"pt-3 border-t border-line flex flex-wrap gap-2.5"},i.default.createElement("button",{type:"button",onClick:()=>W(d.id),className:"min-h-[38px] px-4 rounded-md bg-obsidian text-white text-xs font-semibold hover:bg-pine inline-flex items-center gap-1.5 transition-colors"},i.default.createElement(ro,{className:"w-3.5 h-3.5"}),"View assets & compare quotes (",d.quotes.length,")"),d.status!=="escrow-locked"&&i.default.createElement("button",{type:"button",onClick:()=>{Pt(d.id),mt(k=>({...k,note:""}))},className:"min-h-[38px] px-4 rounded-md border border-line-strong bg-surface text-xs font-semibold text-ink hover:border-pine hover:text-pine transition-colors"},"Submit quote as qualifier")))))),i.default.createElement("aside",{className:"lg:col-span-4 space-y-4"},i.default.createElement("div",null,i.default.createElement("h2",{className:"font-editorial text-3xl text-ink"},"Qualified makers"),i.default.createElement("p",{className:"text-sm text-ink-secondary"},"Sample profiles with ratings and previous work.")),i.default.createElement("div",{className:"space-y-3"},s.map(d=>i.default.createElement("div",{key:d.id,className:"bg-surface border border-line rounded-xl p-4 space-y-2.5"},i.default.createElement("div",{className:"flex items-start justify-between gap-2"},i.default.createElement("div",null,i.default.createElement("p",{className:"text-sm font-semibold text-ink flex items-center gap-1.5"},d.name,i.default.createElement(to,{className:"w-3.5 h-3.5 text-pine shrink-0"})),i.default.createElement("p",{className:"text-[11px] text-ink-secondary"},d.college)),i.default.createElement("span",{className:"px-2 py-0.5 rounded bg-pine-tint text-pine text-[11px] font-metric font-semibold inline-flex items-center gap-1"},i.default.createElement(co,{className:"w-3 h-3"}),d.rating)),i.default.createElement("p",{className:"text-xs text-ink-secondary leading-relaxed"},d.pastWorkNote),i.default.createElement("div",{className:"flex items-center justify-between text-[11px] font-metric text-ink-tertiary pt-1 border-t border-line"},i.default.createElement("span",null,d.completedBuilds," verified builds"),i.default.createElement("span",null,"~",d.avgTurnaroundDays,"d delivery")),i.default.createElement("a",{href:d.verifiedLinks[0],target:"_blank",rel:"noreferrer",className:"text-xs font-semibold text-pine hover:underline inline-flex items-center gap-1"},"Inspect past work ",i.default.createElement(tr,{className:"w-3 h-3"})))))))),C==="final-year"&&i.default.createElement("div",{className:"tab-panel space-y-8"},i.default.createElement("div",{className:"flex flex-col sm:flex-row sm:items-center justify-between gap-4"},i.default.createElement("div",null,i.default.createElement("h2",{className:"font-editorial text-3xl text-ink"},"B.Tech Final-Year Project Studio"),i.default.createElement("p",{className:"text-sm text-ink-secondary mt-1"},"Select a publishable-ready research track or send your team's custom idea. Our constructor team sends an itemized quote before anything begins.")),i.default.createElement("div",{className:"inline-flex rounded-md border border-line bg-surface p-1 shrink-0 self-start"},i.default.createElement("button",{type:"button",onClick:()=>M("tracks"),className:`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${S==="tracks"?"bg-pine text-white":"text-ink-secondary hover:text-ink"}`},"Existing tracks"),i.default.createElement("button",{type:"button",onClick:()=>M("custom"),className:`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${S==="custom"?"bg-pine text-white":"text-ink-secondary hover:text-ink"}`},"Custom idea brief"))),S==="tracks"?i.default.createElement("div",{className:"space-y-6"},i.default.createElement("div",{className:"flex flex-wrap gap-2"},_l.map(d=>i.default.createElement("button",{key:d,type:"button",onClick:()=>O(d),className:`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${T===d?"bg-obsidian text-white border-obsidian":"bg-surface border-line text-ink-secondary hover:border-line-strong"}`},d))),i.default.createElement("div",{className:"grid md:grid-cols-2 lg:grid-cols-3 gap-5"},Wl.map(d=>i.default.createElement("article",{key:d.id,className:"bg-surface border border-line rounded-xl overflow-hidden flex flex-col"},i.default.createElement("div",{className:"aspect-[16/9] w-full overflow-hidden bg-obsidian relative"},i.default.createElement("img",{src:a(d.image),alt:d.title,className:"w-full h-full object-cover"}),i.default.createElement("span",{className:"absolute top-3 left-3 px-2.5 py-1 rounded-md bg-obsidian/90 text-moss text-[11px] font-metric border border-white/15"},d.publicationTarget)),i.default.createElement("div",{className:"p-5 flex-1 flex flex-col justify-between gap-4"},i.default.createElement("div",{className:"space-y-2"},i.default.createElement("p",{className:"text-xs font-metric text-ink-tertiary"},d.domain," · ",d.durationWeeks),i.default.createElement("h3",{className:"text-base font-semibold text-ink leading-snug"},d.title),i.default.createElement("p",{className:"text-xs text-ink-secondary leading-relaxed"},d.novelty),i.default.createElement("div",{className:"flex flex-wrap gap-1.5 pt-1"},d.stack.map(k=>i.default.createElement("span",{key:k,className:"px-2 py-0.5 rounded bg-canvas border border-line text-[11px] text-ink-secondary"},k)))),i.default.createElement("div",{className:"pt-3 border-t border-line flex items-center justify-between gap-2"},i.default.createElement("div",null,i.default.createElement("p",{className:"text-[11px] text-ink-tertiary"},"Indicative quote"),i.default.createElement("p",{className:"font-metric text-sm font-semibold text-ink"},d.guideEstimate)),i.default.createElement("button",{type:"button",onClick:()=>be(d),className:"min-h-[38px] px-3.5 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover whitespace-nowrap"},"Request quote"))))))):i.default.createElement("form",{onSubmit:d=>nr(d,null),className:"bg-surface border border-line rounded-xl p-6 max-w-3xl space-y-4"},i.default.createElement("h3",{className:"font-editorial text-2xl text-ink"},"Submit a custom project requirement"),i.default.createElement("p",{className:"text-xs text-ink-secondary"},"Tell our constructor team what your guide expects. They will reply with an itemized build plan, publication readiness notes, and fixed INR quote."),i.default.createElement("div",{className:"grid sm:grid-cols-2 gap-4"},i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-team",className:"block text-xs font-semibold mb-1"},"Team name *"),i.default.createElement("input",{id:"fy-team",required:!0,value:ee.teamName,onChange:d=>me(k=>({...k,teamName:d.target.value})),placeholder:"e.g. Team Horizon",className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-col",className:"block text-xs font-semibold mb-1"},"College *"),i.default.createElement("input",{id:"fy-col",required:!0,value:ee.college,onChange:d=>me(k=>({...k,college:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-dept",className:"block text-xs font-semibold mb-1"},"Department"),i.default.createElement("select",{id:"fy-dept",value:ee.department,onChange:d=>me(k=>({...k,department:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"},["Data Science","AI & ML","CSE","ECE / IoT","IT","Cybersecurity"].map(d=>i.default.createElement("option",{key:d},d)))),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-pub",className:"block text-xs font-semibold mb-1"},"Target outcome"),i.default.createElement("select",{id:"fy-pub",value:ee.publicationTarget,onChange:d=>me(k=>({...k,publicationTarget:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"},["IEEE / Scopus Ready","Springer / Journal Ready","College Capstone Only","Hackathon / Startup Prototype"].map(d=>i.default.createElement("option",{key:d},d)))),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-size",className:"block text-xs font-semibold mb-1"},"Team size"),i.default.createElement("input",{id:"fy-size",type:"number",min:"1",max:"6",value:ee.teamSize,onChange:d=>me(k=>({...k,teamSize:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-due",className:"block text-xs font-semibold mb-1"},"Final review deadline"),i.default.createElement("input",{id:"fy-due",type:"date",value:ee.deadline,onChange:d=>me(k=>({...k,deadline:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"}))),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-title",className:"block text-xs font-semibold mb-1"},"Project idea / title *"),i.default.createElement("input",{id:"fy-title",required:!0,value:ee.customTitle,onChange:d=>me(k=>({...k,customTitle:d.target.value})),placeholder:"e.g. Crop Disease Detection with Drone Imagery & Edge Alerts",className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"fy-req",className:"block text-xs font-semibold mb-1"},"Requirements, datasets, hardware, or guide feedback *"),i.default.createElement("textarea",{id:"fy-req",required:!0,rows:4,value:ee.requirements,onChange:d=>me(k=>({...k,requirements:d.target.value})),placeholder:"Describe what modules, benchmarks, or paper format your team needs...",className:"w-full p-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("button",{type:"submit",className:"min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover"},"Send brief to Constructor Team")),i.default.createElement("div",{className:"space-y-4 pt-6 border-t border-line"},i.default.createElement("h3",{className:"font-editorial text-2xl text-ink"},"Active team requests & quotes (",p.length,")"),i.default.createElement("div",{className:"space-y-4"},p.map(d=>i.default.createElement("div",{key:d.id,className:"bg-surface border border-line rounded-xl p-5 space-y-4"},i.default.createElement("div",{className:"flex flex-wrap items-start justify-between gap-3"},i.default.createElement("div",null,i.default.createElement("p",{className:"text-xs font-metric text-ink-tertiary"},d.trackType," · ",d.publicationTarget," · ",d.teamSize," members"),i.default.createElement("h4",{className:"text-base font-semibold text-ink mt-0.5"},d.teamName," — ",d.title),i.default.createElement("p",{className:"text-xs text-ink-secondary"},d.college," · ",d.department," · Target review ",d.deadline)),i.default.createElement("span",{className:`px-2.5 py-1 rounded-md text-xs font-medium border ${d.status==="in-progress"?"bg-verified-tint text-verified border-verified-border":d.status==="quoted"?"bg-gold-soft text-gold-deep border-gold/40":"bg-canvas text-ink-secondary border-line"}`},d.status==="in-progress"?"Escrow active":d.status==="quoted"?"Quote received":"Awaiting quote")),i.default.createElement("p",{className:"text-sm text-ink-secondary"},d.requirements),d.constructorQuote?i.default.createElement("div",{className:"bg-canvas border border-line rounded-lg p-4 space-y-3"},i.default.createElement("div",{className:"flex flex-wrap items-center justify-between gap-2"},i.default.createElement("div",null,i.default.createElement("p",{className:"text-xs font-semibold text-ink"},d.constructorQuote.architect),i.default.createElement("p",{className:"text-[11px] text-ink-secondary"},d.constructorQuote.durationWeeks," weeks · itemized milestone quote")),i.default.createElement("p",{className:"font-editorial text-3xl text-pine font-metric"},Ne(d.constructorQuote.priceInr))),i.default.createElement("div",{className:"divide-y divide-line text-xs"},d.constructorQuote.breakdown.map(k=>i.default.createElement("div",{key:k.item,className:"py-1.5 flex items-center justify-between gap-4"},i.default.createElement("span",{className:"text-ink-secondary"},k.item),i.default.createElement("span",{className:"font-metric font-semibold text-ink"},Ne(k.amount))))),i.default.createElement("p",{className:"text-xs text-ink-secondary italic"},d.constructorQuote.note),d.status!=="in-progress"&&i.default.createElement("button",{type:"button",onClick:()=>Ia(d),className:"min-h-[40px] px-4 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover inline-flex items-center gap-1.5"},"Accept quote & try Payment Protect ",i.default.createElement(eo,{className:"w-3.5 h-3.5"}))):i.default.createElement("button",{type:"button",onClick:()=>aa(d.id),className:"min-h-[38px] px-4 rounded-md border border-pine text-pine text-xs font-semibold hover:bg-pine-tint"},"Simulate Constructor Team quote response"))))),i.default.createElement("div",{className:"p-5 rounded-xl bg-pine-tint border border-pine-border flex items-start gap-3"},i.default.createElement(Yt,{className:"w-5 h-5 text-pine shrink-0 mt-0.5"}),i.default.createElement("p",{className:"text-xs text-ink leading-relaxed"},i.default.createElement("strong",null,"Academic integrity commitment:")," Every final-year track includes guided architecture, original dataset experiments, reproducibility scripts, and viva defense walkthrough sessions so your team understands and defends every line independently."))),C==="escrow"&&i.default.createElement("div",{className:"tab-panel space-y-10"},i.default.createElement("div",{className:"bg-surface border border-line rounded-2xl p-6 sm:p-8 space-y-6"},i.default.createElement("div",{className:"max-w-3xl space-y-2"},i.default.createElement("p",{className:"text-xs font-metric text-pine font-semibold"},"PAYMENT PROTECT  /  ESCROW DEMO"),i.default.createElement("h2",{className:"font-editorial text-3xl sm:text-4xl text-ink leading-tight"},"Split the price across three milestones."),i.default.createElement("p",{className:"text-sm text-ink-secondary leading-relaxed"},"See how a 30% deposit, 40% staging review and 30% handover would work. This simulator does not hold funds, verify deliveries or provide a real dispute service.")),i.default.createElement("div",{className:"bg-canvas border border-line rounded-xl p-5 space-y-5"},i.default.createElement("div",{className:"flex flex-wrap items-center justify-between gap-4"},i.default.createElement("div",{className:"w-full sm:flex-1 sm:min-w-[220px]"},i.default.createElement("label",{htmlFor:"esc-slider",className:"block text-sm font-semibold text-ink mb-2"},"Quote amount in INR ",i.default.createElement("span",{className:"font-metric text-pine"},Ne(ta.total))),i.default.createElement("input",{"aria-label":"Exact quote in INR",type:"number",min:"0",max:"10000000",step:"1",value:ea,onChange:d=>ht(d.target.value===""?"":Math.max(0,Math.min(1e7,Math.round(Number(d.target.value))))),className:"mb-3 border border-line rounded-md bg-surface px-3 py-2 w-full"}),i.default.createElement("input",{id:"esc-slider",type:"range",min:"0",max:Math.max(25e3,Number(ea)),step:"1",value:ea,onChange:d=>ht(Number(d.target.value)),className:"w-full"})),i.default.createElement("div",{className:"flex flex-wrap gap-4 text-right text-xs"},i.default.createElement("div",null,i.default.createElement("p",{className:"text-ink-tertiary"},"Platform fee (",ta.feePercent,"%)"),i.default.createElement("p",{className:"font-metric text-sm font-semibold text-ink"},Ne(ta.fee))),i.default.createElement("div",null,i.default.createElement("p",{className:"text-ink-tertiary"},"Maker receives net"),i.default.createElement("p",{className:"font-metric text-sm font-semibold text-verified"},Ne(ta.makerNet))))),i.default.createElement("div",{className:"grid md:grid-cols-3 gap-4"},ta.gates.map(d=>i.default.createElement("div",{key:d.id,className:"bg-surface border border-line rounded-xl p-4 space-y-2"},i.default.createElement("div",{className:"flex items-center justify-between"},i.default.createElement("span",{className:"text-xs font-metric font-semibold text-pine"},"GATE ",d.step," · ",d.pct,"%"),i.default.createElement(io,{className:"w-3.5 h-3.5 text-ink-tertiary"})),i.default.createElement("p",{className:"font-editorial text-3xl text-ink font-metric"},Ne(d.amount)),i.default.createElement("p",{className:"text-sm font-semibold text-ink"},d.label),i.default.createElement("p",{className:"text-xs text-ink-secondary leading-relaxed"},d.heldBy),i.default.createElement("p",{className:"text-[11px] text-ink-tertiary pt-1 border-t border-line"},"Unlock: ",d.unlockRule)))))),i.default.createElement("div",{className:"space-y-4"},i.default.createElement("div",null,i.default.createElement("h3",{className:"font-editorial text-2xl text-ink"},"Payment Protect orders (",g.length,")"),i.default.createElement("p",{className:"text-xs text-ink-secondary"},"Try each step on this device. All balances and disputes are simulated.")),i.default.createElement("div",{className:"space-y-4"},g.map(d=>{let k=tc[d.stage]||tc["deposit-pending"],q=fs(d.totalInr,.05);return i.default.createElement("div",{key:d.id,className:"bg-surface border border-line rounded-xl p-5 space-y-4"},i.default.createElement("div",{className:"flex flex-wrap items-start justify-between gap-3"},i.default.createElement("div",null,i.default.createElement("p",{className:"text-xs font-metric text-ink-tertiary"},d.kind," · Updated ",d.updatedAt),i.default.createElement("h4",{className:"text-base font-semibold text-ink mt-0.5"},d.title),i.default.createElement("p",{className:"text-xs text-ink-secondary"},"Counterparty: ",d.counterparty)),i.default.createElement("div",{className:"text-right space-y-1"},i.default.createElement("span",{className:`inline-block px-2.5 py-1 rounded-md text-xs font-medium border ${k.tone}`},k.label),i.default.createElement("p",{className:"font-metric text-sm font-semibold text-ink"},Ne(d.totalInr)," total"))),i.default.createElement("div",{className:"grid sm:grid-cols-3 gap-2 text-xs"},i.default.createElement("div",{className:`p-2.5 rounded-lg border ${d.stage==="deposit-pending"?"bg-canvas border-line":"bg-verified-tint border-verified-border text-verified"}`},"1. Deposit (30%): ",i.default.createElement("strong",null,Ne(q.deposit))),i.default.createElement("div",{className:`p-2.5 rounded-lg border ${["staging-review","completed"].includes(d.stage)?"bg-verified-tint border-verified-border text-verified":"bg-canvas border-line"}`},"2. Demo (40%): ",i.default.createElement("strong",null,Ne(q.staging))),i.default.createElement("div",{className:`p-2.5 rounded-lg border ${d.stage==="completed"?"bg-verified-tint border-verified-border text-verified":"bg-canvas border-line"}`},"3. Handover (30%): ",i.default.createElement("strong",null,Ne(q.handover)))),i.default.createElement("p",{className:"text-xs text-ink-secondary"},"Preview status ",i.default.createElement("span",{className:"font-metric text-ink"},d.stagingUrl)),i.default.createElement("div",{className:"flex flex-wrap gap-2"},d.stage==="deposit-pending"&&i.default.createElement("button",{type:"button",onClick:()=>ba(d.id,"deposit-locked",`Locked 30% (${Ne(q.deposit)}) in escrow`),className:"min-h-[36px] px-3.5 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover"},"Simulate 30% deposit"),d.stage==="deposit-locked"&&i.default.createElement("button",{type:"button",onClick:()=>ba(d.id,"staging-review","Watermarked staging preview posted for client review"),className:"min-h-[36px] px-3.5 rounded-md bg-obsidian text-white text-xs font-semibold hover:bg-pine"},"Maker: Post watermarked demo"),d.stage==="staging-review"&&i.default.createElement("button",{type:"button",onClick:()=>ba(d.id,"completed",`Final handover signed off — ${Ne(q.makerNet)} simulated maker payout`),className:"min-h-[36px] px-3.5 rounded-md bg-verified text-white text-xs font-semibold inline-flex items-center gap-1"},i.default.createElement(Qt,{className:"w-3.5 h-3.5"}),"Approve demo & release final handover"),d.stage!=="completed"&&d.stage!=="disputed"&&i.default.createElement("button",{type:"button",onClick:()=>ba(d.id,"disputed","Dispute recorded locally. No payment or moderator request was sent."),className:"min-h-[36px] px-3.5 rounded-md border border-crimson-border text-crimson text-xs font-semibold hover:bg-crimson-tint"},"Flag a dispute")))}))),i.default.createElement("div",{className:"grid sm:grid-cols-2 gap-4"},i.default.createElement("div",{className:"bg-surface border border-line rounded-xl p-5 space-y-2"},i.default.createElement("h3",{className:"font-editorial text-2xl text-ink"},"For buyers"),i.default.createElement("p",{className:"text-sm text-ink-secondary"},"Agree on scope, deadlines and revisions in writing. Check the working preview against your brief and record problems before accepting delivery.")),i.default.createElement("div",{className:"bg-surface border border-line rounded-xl p-5 space-y-2"},i.default.createElement("h3",{className:"font-editorial text-2xl text-ink"},"For makers"),i.default.createElement("p",{className:"text-sm text-ink-secondary"},"Keep the source private during review. Show a watermarked preview and agree on the files, documentation and access included in final handover."))))),i.default.createElement(pt,{open:B,onClose:()=>pe(!1),title:"Drop your portfolio brief",description:"Share your resume, photos, achievements, and GitHub links so verified makers can send custom quotes.",wide:!0},i.default.createElement("form",{onSubmit:I,className:"space-y-4"},i.default.createElement("div",{className:"grid sm:grid-cols-2 gap-3"},i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-name",className:"block text-xs font-semibold mb-1"},"Full name *"),i.default.createElement("input",{id:"brf-name",required:!0,value:H.studentName,onChange:d=>b(k=>({...k,studentName:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-col",className:"block text-xs font-semibold mb-1"},"College *"),i.default.createElement("input",{id:"brf-col",required:!0,value:H.college,onChange:d=>b(k=>({...k,college:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-role",className:"block text-xs font-semibold mb-1"},"Target role *"),i.default.createElement("input",{id:"brf-role",required:!0,value:H.targetRole,onChange:d=>b(k=>({...k,targetRole:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-bud",className:"block text-xs font-semibold mb-1"},"Expected budget band"),i.default.createElement("select",{id:"brf-bud",value:H.budgetBand,onChange:d=>b(k=>({...k,budgetBand:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"},i.default.createElement("option",null,"₹1,200 – ₹1,800"),i.default.createElement("option",null,"₹1,800 – ₹3,000"),i.default.createElement("option",null,"₹3,000 – ₹5,000"),i.default.createElement("option",null,"₹5,000+"))),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-res",className:"block text-xs font-semibold mb-1"},"Résumé reference (only the file name is saved)"),i.default.createElement("input",{id:"brf-res",type:"file",accept:".pdf,.doc,.docx",onChange:d=>b(k=>({...k,resumeFileName:d.target.files?.[0]?.name||k.resumeFileName})),className:"w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-pine-tint file:text-pine file:font-semibold"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-due",className:"block text-xs font-semibold mb-1"},"Preferred deadline"),i.default.createElement("input",{id:"brf-due",type:"date",value:H.deadline,onChange:d=>b(k=>({...k,deadline:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"}))),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-sum",className:"block text-xs font-semibold mb-1"},"Short resume highlights / instructions"),i.default.createElement("textarea",{id:"brf-sum",rows:2,value:H.resumeSummary,onChange:d=>b(k=>({...k,resumeSummary:d.target.value})),className:"w-full p-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"brf-git",className:"block text-xs font-semibold mb-1"},"GitHub repo links (one per line or comma-separated)"),i.default.createElement("textarea",{id:"brf-git",rows:2,value:H.githubInput,onChange:d=>b(k=>({...k,githubInput:d.target.value})),placeholder:"https://github.com/username/project-one",className:"w-full p-3 rounded-md border border-line bg-canvas text-sm font-metric"})),i.default.createElement("div",{className:"grid sm:grid-cols-2 gap-4 pt-1"},i.default.createElement("div",{className:"p-3.5 rounded-lg border border-dashed border-line-strong bg-canvas space-y-2"},i.default.createElement("label",{htmlFor:"brf-ach",className:"block text-xs font-semibold text-ink"},"Your photos & achievement certificates"),i.default.createElement("input",{id:"brf-ach",type:"file",multiple:!0,accept:"image/jpeg,image/png,image/webp,image/gif",onChange:d=>lr("achievementImages",d.target.files),className:"w-full text-xs file:mr-2 file:py-1.5 file:px-2.5 file:rounded file:border-0 file:bg-pine-tint file:text-pine file:font-semibold"}),H.achievementImages.length>0&&i.default.createElement("div",{className:"flex flex-wrap gap-2 pt-1"},H.achievementImages.map(d=>i.default.createElement("div",{key:d.id,className:"relative w-14 h-14 rounded overflow-hidden border border-line"},i.default.createElement("img",{src:a(d.url),alt:d.label,className:"w-full h-full object-cover"}),i.default.createElement("button",{type:"button",onClick:()=>b(k=>({...k,achievementImages:k.achievementImages.filter(q=>q.id!==d.id)})),className:"absolute top-0 right-0 bg-obsidian text-white p-0.5"},i.default.createElement(ar,{className:"w-2.5 h-2.5"})))))),i.default.createElement("div",{className:"p-3.5 rounded-lg border border-dashed border-line-strong bg-canvas space-y-2"},i.default.createElement("label",{htmlFor:"brf-prj",className:"block text-xs font-semibold text-ink"},"Project screenshots"),i.default.createElement("input",{id:"brf-prj",type:"file",multiple:!0,accept:"image/jpeg,image/png,image/webp,image/gif",onChange:d=>lr("projectImages",d.target.files),className:"w-full text-xs file:mr-2 file:py-1.5 file:px-2.5 file:rounded file:border-0 file:bg-pine-tint file:text-pine file:font-semibold"}),H.projectImages.length>0&&i.default.createElement("div",{className:"flex flex-wrap gap-2 pt-1"},H.projectImages.map(d=>i.default.createElement("div",{key:d.id,className:"relative w-14 h-14 rounded overflow-hidden border border-line"},i.default.createElement("img",{src:a(d.url),alt:d.label,className:"w-full h-full object-cover"}),i.default.createElement("button",{type:"button",onClick:()=>b(k=>({...k,projectImages:k.projectImages.filter(q=>q.id!==d.id)})),className:"absolute top-0 right-0 bg-obsidian text-white p-0.5"},i.default.createElement(ar,{className:"w-2.5 h-2.5"}))))))),i.default.createElement("button",{type:"submit",className:"w-full min-h-[44px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover"},"Publish portfolio brief (local demo)"))),i.default.createElement(pt,{open:!!$&&!ka,onClose:()=>W(null),title:$?`${$.studentName}'s portfolio brief`:"",description:$?`${$.college} · ${$.targetRole}`:"",wide:!0},$&&i.default.createElement("div",{className:"space-y-6"},i.default.createElement("div",{className:"grid sm:grid-cols-2 gap-4"},i.default.createElement("div",{className:"space-y-2"},i.default.createElement("p",{className:"text-xs font-semibold text-ink"},"Dropped GitHub repos & resume"),i.default.createElement("p",{className:"text-xs px-3 py-2 rounded-md bg-canvas border border-line"},"Resume: ",i.default.createElement("strong",null,$.resumeFileName)),$.githubLinks.map(d=>i.default.createElement("a",{key:d,href:Hl(d),target:"_blank",rel:"noreferrer",className:"block text-xs text-pine hover:underline truncate font-metric"},d))),i.default.createElement("div",{className:"space-y-2"},i.default.createElement("p",{className:"text-xs font-semibold text-ink"},"Attached photos & screenshots"),i.default.createElement("div",{className:"grid grid-cols-2 gap-2"},[...$.achievementImages,...$.projectImages].map(d=>i.default.createElement("div",{key:d.id,className:"rounded-lg overflow-hidden border border-line bg-canvas"},i.default.createElement("img",{src:a(d.url),alt:d.label,className:"w-full aspect-[16/10] object-cover"}),i.default.createElement("p",{className:"px-2 py-1 text-[10px] text-ink-secondary truncate"},d.label)))))),i.default.createElement("div",{className:"pt-4 border-t border-line space-y-3"},i.default.createElement("div",{className:"flex items-center justify-between"},i.default.createElement("h3",{className:"font-editorial text-2xl text-ink"},"Maker quotes (",$.quotes.length,")"),$.status!=="escrow-locked"&&i.default.createElement("button",{type:"button",onClick:()=>Pt($.id),className:"text-xs font-semibold text-pine hover:underline"},"+ Add qualifier quote")),$.quotes.length===0?i.default.createElement("p",{className:"text-sm text-ink-secondary py-4"},"No quotes yet — click “+ Add qualifier quote” to simulate a verified student maker quoting this brief."):i.default.createElement("div",{className:"space-y-3"},$.quotes.map(d=>i.default.createElement("div",{key:d.id,className:"p-4 rounded-xl bg-canvas border border-line space-y-2"},i.default.createElement("div",{className:"flex flex-wrap items-start justify-between gap-2"},i.default.createElement("div",null,i.default.createElement("p",{className:"text-sm font-semibold text-ink"},d.makerName," · ",i.default.createElement("span",{className:"text-xs font-normal text-ink-secondary"},d.makerCollege)),i.default.createElement("p",{className:"text-xs text-ink-secondary font-metric"},d.completedBuilds," verified builds · ★ ",d.rating," · ",d.deliveryDays," days delivery")),i.default.createElement("p",{className:"font-editorial text-3xl text-pine font-metric"},Ne(d.priceInr))),i.default.createElement("p",{className:"text-xs text-ink-secondary"},d.deliverables),i.default.createElement("p",{className:"text-xs text-ink italic"},"“",d.note,"”"),i.default.createElement("div",{className:"pt-2 flex flex-wrap items-center justify-between gap-2"},i.default.createElement("a",{href:Hl(d.pastWorkUrl),target:"_blank",rel:"noreferrer",className:"text-xs font-semibold text-pine hover:underline inline-flex items-center gap-1"},"Past work proof ",i.default.createElement(tr,{className:"w-3 h-3"})),$.status!=="escrow-locked"&&i.default.createElement("button",{type:"button",onClick:()=>he($,d),className:"min-h-[36px] px-4 rounded-md bg-pine text-white text-xs font-semibold hover:bg-pine-hover"},"Accept quote & view payment demo")))))))),i.default.createElement(pt,{open:!!ka,onClose:()=>Pt(null),title:"Submit a verified maker quote",description:"Only qualifiers with past recorded work may quote on student briefs."},i.default.createElement("form",{onSubmit:V,className:"space-y-4"},i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"q-maker",className:"block text-xs font-semibold mb-1"},"Select verified qualifier"),i.default.createElement("select",{id:"q-maker",value:ne.makerId,onChange:d=>{let k=s.find(q=>q.id===d.target.value);mt(q=>({...q,makerId:d.target.value,pastWorkUrl:k?.verifiedLinks?.[0]||""}))},className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"},s.map(d=>i.default.createElement("option",{key:d.id,value:d.id},d.name," (",d.completedBuilds," builds · ★ ",d.rating,")")))),i.default.createElement("div",{className:"grid grid-cols-2 gap-3"},i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"q-price",className:"block text-xs font-semibold mb-1"},"Quote price (INR)"),i.default.createElement("input",{id:"q-price",required:!0,type:"number",min:"500",max:"50000",value:ne.priceInr,onChange:d=>mt(k=>({...k,priceInr:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"q-days",className:"block text-xs font-semibold mb-1"},"Delivery days"),i.default.createElement("input",{id:"q-days",required:!0,type:"number",min:"1",max:"30",value:ne.deliveryDays,onChange:d=>mt(k=>({...k,deliveryDays:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric"}))),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"q-deliv",className:"block text-xs font-semibold mb-1"},"Included deliverables"),i.default.createElement("textarea",{id:"q-deliv",rows:2,value:ne.deliverables,onChange:d=>mt(k=>({...k,deliverables:d.target.value})),className:"w-full p-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"q-note",className:"block text-xs font-semibold mb-1"},"Short pitch to the student"),i.default.createElement("input",{id:"q-note",value:ne.note,onChange:d=>mt(k=>({...k,note:d.target.value})),placeholder:"Explain why your past work fits their brief",className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("button",{type:"submit",className:"w-full min-h-[42px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover"},"Send quote (",Ne(ne.priceInr),")"))),i.default.createElement(pt,{open:!!je,onClose:()=>be(null),title:je?`Request quote · ${je.domain}`:"",description:je?.title||""},je&&i.default.createElement("form",{onSubmit:d=>nr(d,je),className:"space-y-4"},i.default.createElement("ul",{className:"space-y-1 text-xs text-ink-secondary bg-canvas border border-line rounded-lg p-3"},je.deliverables.map(d=>i.default.createElement("li",{key:d,className:"flex items-center gap-1.5"},i.default.createElement(ft,{className:"w-3.5 h-3.5 text-pine shrink-0"}),d))),i.default.createElement("div",{className:"grid grid-cols-2 gap-3"},i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"tm-name",className:"block text-xs font-semibold mb-1"},"Team name *"),i.default.createElement("input",{id:"tm-name",required:!0,value:ee.teamName,onChange:d=>me(k=>({...k,teamName:d.target.value})),placeholder:"e.g. Team Alpha",className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"tm-size",className:"block text-xs font-semibold mb-1"},"Members"),i.default.createElement("input",{id:"tm-size",type:"number",min:"1",max:"6",value:ee.teamSize,onChange:d=>me(k=>({...k,teamSize:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric"}))),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"tm-col",className:"block text-xs font-semibold mb-1"},"College *"),i.default.createElement("input",{id:"tm-col",required:!0,value:ee.college,onChange:d=>me(k=>({...k,college:d.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("div",null,i.default.createElement("label",{htmlFor:"tm-req",className:"block text-xs font-semibold mb-1"},"Any customization or guide requirement"),i.default.createElement("textarea",{id:"tm-req",rows:2,value:ee.requirements,onChange:d=>me(k=>({...k,requirements:d.target.value})),placeholder:"Dataset changes, paper format, hardware preferences...",className:"w-full p-3 rounded-md border border-line bg-canvas text-sm"})),i.default.createElement("button",{type:"submit",className:"w-full min-h-[42px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover inline-flex items-center justify-center gap-1.5"},i.default.createElement(ya,{className:"w-4 h-4"}),"Send request to Constructor Team"))))}var y=At(gt(),1);var nc=["All","AI / ML","Portfolio","Full-Stack","Data Analytics"];function ic({workspace:e,image:t,book:a,startSelling:r}){let{marketListings:o,setMarketListings:l,marketOrders:n,setMarketOrders:s,candidate:u,showToast:p}=e,[v,g]=(0,y.useState)("all"),[x,L]=(0,y.useState)("All"),[C,A]=(0,y.useState)(""),[E,m]=(0,y.useState)("popular"),[c,h]=(0,y.useState)(null),[w,N]=(0,y.useState)(r),[S,M]=(0,y.useState)({type:"project",title:"",category:"AI / ML",priceInr:1499,stack:"Python, React",deliveryDays:0,summary:""}),T=(0,y.useMemo)(()=>{let b=C.trim().toLowerCase(),j=o.filter(W=>!(v!=="all"&&W.type!==v||x!=="All"&&W.category!==x||b&&!`${W.title} ${W.seller} ${W.college} ${W.stack.join(" ")}`.toLowerCase().includes(b)));return E==="low"?j.sort((W,$)=>W.priceInr-$.priceInr):E==="high"?j.sort((W,$)=>$.priceInr-W.priceInr):E==="popular"&&j.sort((W,$)=>($.salesCount||0)-(W.salesCount||0)),j},[o,v,x,C,E]),O=o.find(b=>b.id===c)||null,B=ec(S.priceInr,.05),pe=b=>{if(b.preventDefault(),!S.title.trim()||!S.seller?.trim()||!S.college?.trim())return p("Enter your name, college and listing title.");let j={id:`mkt-${Date.now()}`,type:S.type,title:S.title.trim(),category:S.category,priceInr:Math.max(199,Number(S.priceInr)||999),seller:S.seller?.trim()||u.preferredName||"Student maker",college:S.college?.trim()||u.education?.[0]?.institution||"Student Studio",image:S.type==="service"?"./images/market-studio.jpg":"./images/twinny-vault.jpg",stack:S.stack.split(",").map(W=>W.trim()).filter(Boolean),deliveryDays:S.type==="project"?0:Math.max(1,Number(S.deliveryDays)||3),deliverables:["Source code / live deliverables","Architecture README","Guided walkthrough session"],summary:S.summary.trim()||"Student-built reference deliverable ready for customization.",salesCount:0};l(W=>[j,...W]),N(!1),M({type:"project",title:"",category:"AI / ML",priceInr:1499,stack:"Python, React",deliveryDays:0,summary:""}),g("all"),m("recent"),L("All"),A(""),p(`Listed "${j.title}" on Campus Market`)},H=b=>{s(j=>[{id:`ord-${Date.now()}`,listingId:b.id,title:b.title,priceInr:b.priceInr,status:"See Payment Protect",date:new Date().toLocaleDateString("en-IN")},...j]),h(null),a(b)};return y.default.createElement("div",{className:"space-y-6"},y.default.createElement("div",{className:"flex flex-wrap items-center justify-between gap-4"},y.default.createElement("div",null,y.default.createElement("h2",{className:"font-editorial text-3xl text-ink"},"Student marketplace"),y.default.createElement("p",{className:"text-sm text-ink-secondary"},"Browse reference kits or offer portfolio design and development services on this device.")),y.default.createElement("div",{className:"flex items-center gap-4 flex-wrap text-sm font-semibold"},y.default.createElement("button",{type:"button",className:"min-h-[44px] px-5 rounded-md bg-pine text-white hover:bg-pine-hover inline-flex items-center gap-2",onClick:()=>N(!0)},y.default.createElement(ct,{size:16})," Sell your work"),y.default.createElement("a",{href:"#list",className:"text-pine underline"},"Submit a listing for review"))),y.default.createElement("div",{className:"space-y-6"},y.default.createElement("div",{className:"catalog-toolbar flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-line pb-4"},y.default.createElement("div",{className:"flex flex-wrap items-center gap-1.5",role:"tablist","aria-label":"Listing type"},[{id:"all",label:`All (${o.length})`},{id:"project",label:"Project Kits"},{id:"service",label:"Portfolios & Contracts"}].map(b=>y.default.createElement("button",{key:b.id,type:"button",role:"tab","aria-selected":v===b.id,onClick:()=>g(b.id),className:`min-h-[38px] px-4 rounded-md text-sm font-medium ${v===b.id?"bg-obsidian text-moss":"bg-surface border border-line text-ink-secondary hover:text-ink"}`},b.label))),y.default.createElement("div",{className:"catalog-filters flex flex-wrap items-center gap-2"},y.default.createElement("div",{className:"flex items-center gap-2 bg-surface border border-line rounded-md px-3 min-h-[38px]"},y.default.createElement(fo,{className:"w-3.5 h-3.5 text-ink-tertiary"}),y.default.createElement("input",{"aria-label":"Search market",value:C,onChange:b=>A(b.target.value),placeholder:"Search listings",className:"bg-transparent text-sm focus:outline-none min-w-0 w-full"})),y.default.createElement("select",{"aria-label":"Category",value:x,onChange:b=>L(b.target.value),className:"min-h-[38px] px-2.5 rounded-md border border-line bg-surface text-xs"},nc.map(b=>y.default.createElement("option",{key:b,value:b},b))),y.default.createElement("select",{"aria-label":"Sort",value:E,onChange:b=>m(b.target.value),className:"min-h-[38px] px-2.5 rounded-md border border-line bg-surface text-xs"},y.default.createElement("option",{value:"recent"},"Newest first"),y.default.createElement("option",{value:"popular"},"Most booked"),y.default.createElement("option",{value:"low"},"Lowest price"),y.default.createElement("option",{value:"high"},"Highest price")))),y.default.createElement("div",{className:"grid md:grid-cols-2 lg:grid-cols-3 gap-6"},T.map(b=>y.default.createElement("button",{key:b.id,type:"button",onClick:()=>h(b.id),className:"group bg-surface border border-line hover:border-obsidian rounded-xl overflow-hidden text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-paper flex flex-col"},y.default.createElement("div",{className:"aspect-[16/10] w-full overflow-hidden bg-obsidian relative media-zoom"},y.default.createElement("img",{src:t(b.image),alt:b.title,className:"w-full h-full object-cover"}),y.default.createElement("span",{className:"absolute top-3 left-3 px-2.5 py-1 rounded-md bg-obsidian/80 backdrop-blur text-[11px] font-medium text-moss border border-white/15"},b.type==="project"?"Reference Kit":"Peer Contract")),y.default.createElement("div",{className:"p-5 flex-1 flex flex-col justify-between gap-4"},y.default.createElement("div",null,y.default.createElement("div",{className:"flex items-center justify-between gap-2 text-xs text-ink-tertiary"},y.default.createElement("span",null,b.category),y.default.createElement("span",{className:"inline-flex items-center gap-1"},y.default.createElement(ya,{className:"w-3 h-3"}),b.deliveryDays===0?"Instant repo":`${b.deliveryDays}d delivery`)),y.default.createElement("h2",{className:"mt-1.5 text-base font-semibold text-ink group-hover:text-pine leading-snug"},b.title),y.default.createElement("p",{className:"mt-1.5 text-xs text-ink-secondary line-clamp-2 leading-relaxed"},b.summary)),y.default.createElement("div",{className:"pt-3 border-t border-line flex items-center justify-between gap-2"},y.default.createElement("div",{className:"min-w-0"},y.default.createElement("p",{className:"text-xs font-medium text-ink truncate"},b.seller),y.default.createElement("p",{className:"text-[11px] text-ink-tertiary truncate"},b.college)),y.default.createElement("p",{className:"font-metric text-lg font-bold text-ink shrink-0"},"₹",b.priceInr.toLocaleString("en-IN"))))))),y.default.createElement("section",{id:"integrity-note",className:"grid lg:grid-cols-2 gap-6 pt-4"},y.default.createElement("div",{className:"bg-surface border border-line rounded-xl p-6 space-y-3"},y.default.createElement("h2",{className:"font-editorial text-2xl text-ink"},"How the payment demo works"),y.default.createElement("ol",{className:"space-y-2 text-sm text-ink-secondary list-decimal pl-5"},y.default.createElement("li",null,y.default.createElement("strong",{className:"text-ink"},"Scope & brief:")," Buyer submits repo links or resume details upfront."),y.default.createElement("li",null,y.default.createElement("strong",{className:"text-ink"},"Escrow hold:")," Mark the deposit and review the staging demo."),y.default.createElement("li",null,y.default.createElement("strong",{className:"text-ink"},"Approve & release:")," The example shows a ",y.default.createElement("strong",{className:"text-ink"},"95% payout")," (transparent 5% platform fee)."))),y.default.createElement("div",{className:"bg-pine-tint border border-pine-border rounded-xl p-6 space-y-2"},y.default.createElement("h2",{className:"font-editorial text-2xl text-pine"},"Academic integrity pledge"),y.default.createElement("p",{className:"text-sm text-ink leading-relaxed"},"Project kits are sold strictly as ",y.default.createElement("strong",null,"reference codebases, starter architectures, and viva study guides")," — never as ghostwritten exam submissions. Portfolio, UI, resume, and deployment contracts are personal professional work."))),n.length>0&&y.default.createElement("section",{className:"bg-surface border border-line rounded-xl p-6 space-y-3"},y.default.createElement("h2",{className:"font-editorial text-2xl text-ink"},"Your demo bookings (",n.length,")"),y.default.createElement("div",{className:"divide-y divide-line"},n.map(b=>y.default.createElement("div",{key:b.id,className:"py-2.5 flex justify-between text-sm"},y.default.createElement("span",{className:"font-medium"},b.title),y.default.createElement("span",{className:"text-xs text-pine font-metric"},"₹",b.priceInr.toLocaleString("en-IN")," · ",b.status)))))),y.default.createElement(pt,{open:!!O,onClose:()=>h(null),title:O?.title||"Listing",description:O?`${O.seller} · ${O.college}`:"",wide:!0},O&&y.default.createElement("div",{className:"space-y-5"},y.default.createElement("div",{className:"aspect-[21/9] rounded-lg overflow-hidden border border-line bg-obsidian"},y.default.createElement("img",{src:t(O.image),alt:O.title,className:"w-full h-full object-cover"})),y.default.createElement("p",{className:"text-sm text-ink-secondary leading-relaxed"},O.summary),y.default.createElement("div",{className:"flex flex-wrap gap-1.5"},O.stack.map(b=>y.default.createElement("span",{key:b,className:"px-2.5 py-1 rounded-md bg-canvas border border-line text-xs font-medium inline-flex items-center gap-1"},y.default.createElement(Jt,{className:"w-3 h-3 text-pine"}),b))),y.default.createElement("div",null,y.default.createElement("h3",{className:"text-xs font-semibold text-ink mb-2"},"Included deliverables"),y.default.createElement("ul",{className:"space-y-1.5 text-sm text-ink-secondary"},O.deliverables.map(b=>y.default.createElement("li",{key:b,className:"flex items-start gap-2"},y.default.createElement(ao,{className:"w-4 h-4 text-verified shrink-0 mt-0.5"}),b)))),y.default.createElement("div",{className:"flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-line"},y.default.createElement("div",null,y.default.createElement("p",{className:"text-xs text-ink-tertiary"},"Total price (demo booking)"),y.default.createElement("p",{className:"font-editorial text-3xl text-ink font-metric"},"₹",O.priceInr.toLocaleString("en-IN"))),y.default.createElement("button",{type:"button",onClick:()=>H(O),className:"min-h-[44px] px-6 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover"},O.type==="project"?"Request reference kit":"Book peer contract")))),y.default.createElement(pt,{open:w,onClose:()=>N(!1),title:"List a project or service",description:"Publish on this device. Demo fee is 5%. No payment or personal details are sent.",variant:"drawer"},y.default.createElement("form",{onSubmit:pe,className:"space-y-4"},y.default.createElement("div",{className:"grid sm:grid-cols-2 gap-3"},y.default.createElement("label",{className:"block text-xs font-semibold"},"Seller name",y.default.createElement("input",{required:!0,maxLength:80,value:S.seller||"",onChange:b=>M({...S,seller:b.target.value}),className:"mt-1 w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm"})),y.default.createElement("label",{className:"block text-xs font-semibold"},"College or city",y.default.createElement("input",{required:!0,maxLength:120,value:S.college||"",onChange:b=>M({...S,college:b.target.value}),className:"mt-1 w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm"}))),y.default.createElement("div",{className:"grid grid-cols-2 gap-2"},[["project","B.Tech Project Kit"],["service","Portfolio / Contract"]].map(([b,j])=>y.default.createElement("button",{key:b,type:"button",onClick:()=>M(W=>({...W,type:b})),className:`min-h-[42px] rounded-md border text-xs font-semibold ${S.type===b?"bg-pine text-white border-pine":"bg-canvas border-line"}`},j))),y.default.createElement("div",null,y.default.createElement("label",{htmlFor:"m-t",className:"block text-xs font-semibold mb-1"},"Listing title"),y.default.createElement("input",{id:"m-t",required:!0,value:S.title,onChange:b=>M(j=>({...j,title:b.target.value})),placeholder:"e.g. RAG Chatbot Starter Kit or React Portfolio Build",className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),y.default.createElement("div",{className:"grid grid-cols-2 gap-3"},y.default.createElement("div",null,y.default.createElement("label",{htmlFor:"m-cat",className:"block text-xs font-semibold mb-1"},"Category"),y.default.createElement("select",{id:"m-cat",value:S.category,onChange:b=>M(j=>({...j,category:b.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"},nc.filter(b=>b!=="All").map(b=>y.default.createElement("option",{key:b,value:b},b)))),y.default.createElement("div",null,y.default.createElement("label",{htmlFor:"m-p",className:"block text-xs font-semibold mb-1"},"Price (INR)"),y.default.createElement("input",{id:"m-p",type:"number",min:"199",step:"1",max:"10000000",required:!0,value:S.priceInr,onChange:b=>M(j=>({...j,priceInr:b.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric"}))),y.default.createElement("div",null,y.default.createElement("label",{htmlFor:"m-s",className:"block text-xs font-semibold mb-1"},"Tech stack (comma-separated)"),y.default.createElement("input",{id:"m-s",value:S.stack,onChange:b=>M(j=>({...j,stack:b.target.value})),className:"w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm"})),S.type==="service"&&y.default.createElement("label",{className:"block text-xs font-semibold"},"Delivery time in days",y.default.createElement("input",{type:"number",required:!0,min:"1",max:"365",value:S.deliveryDays||"",onChange:b=>M({...S,deliveryDays:b.target.value}),className:"mt-1 w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm"})),y.default.createElement("div",null,y.default.createElement("label",{htmlFor:"m-d",className:"block text-xs font-semibold mb-1"},"Summary & deliverables"),y.default.createElement("textarea",{id:"m-d",rows:3,required:!0,value:S.summary,onChange:b=>M(j=>({...j,summary:b.target.value})),className:"w-full p-3 rounded-md border border-line bg-canvas text-sm"})),y.default.createElement("div",{className:"p-3.5 rounded-lg bg-canvas border border-line text-xs space-y-1"},y.default.createElement("p",{className:"font-semibold text-ink inline-flex items-center gap-1"},y.default.createElement(no,{className:"w-3.5 h-3.5 text-pine"}),"Transparent seller payout preview"),y.default.createElement("p",{className:"text-ink-secondary"},"Buyer pays ",y.default.createElement("strong",null,"₹",B.gross.toLocaleString("en-IN"))," · Fee (",B.feePercent,"%): ₹",B.fee," · You earn ",y.default.createElement("strong",{className:"text-verified"},"₹",B.net.toLocaleString("en-IN")))),y.default.createElement("button",{type:"submit",className:"w-full min-h-[44px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover"},"Publish listing on this device"))))}var sc=[{id:"mkt-1",type:"project",title:"E-Commerce Fraud Detection ML + 6-Tab Streamlit Kit",category:"AI / ML",priceInr:1499,seller:"Arun Rao",college:"Lakeview Institute of Technology",image:"./images/twinny-vault.jpg",stack:["Python","TensorFlow","Scikit-learn","SHAP","Streamlit"],deliveryDays:0,deliverables:["Full source code (Git repo)","SMOTE/LDA preprocessing notebook","Architecture diagram + README","Viva Q&A prep notes (25 questions)"],summary:"Reference final-year ML codebase featuring a hybrid ANN + DNN ensemble, real-time scoring dashboard, and SHAP explainability.",salesCount:14},{id:"mkt-2",type:"service",title:"Custom Interactive Portfolio + ATS Resume Engineering",category:"Portfolio",priceInr:1999,seller:"Arun Rao",college:"Lakeview Institute of Technology",image:"./images/hero-studio.jpg",stack:["React","HTML5/CSS3","GitHub Pages","ATS PDF"],deliveryDays:4,deliverables:["Live responsive portfolio on GitHub Pages","Single-column ATS PDF with clickable links","Mobile & desktop QA pass","7-day post-delivery tweaks"],summary:"Done-for-you peer contract: turn your raw resume and GitHub repos into a fast, recruiter-ready portfolio site plus clean ATS PDF.",salesCount:9},{id:"mkt-3",type:"project",title:"Dockerized AI Agent Harness & Grader Starter Kit",category:"AI / ML",priceInr:2499,seller:"Rohan Deshmukh",college:"COEP Pune",image:"./images/city-pune.jpg",stack:["Python","Docker","Linux","Automated Testing"],deliveryDays:0,deliverables:["Worker + Verifier agent loop","Isolated Debian/Docker sandbox templates","Deterministic pytest grader scripts","Setup walkthrough PDF"],summary:"Clean starter architecture for building reproducible LLM benchmarks and automated evaluation suites for B.Tech research projects.",salesCount:6},{id:"mkt-4",type:"service",title:"Power BI Operations Dashboard & Report Pack",category:"Data Analytics",priceInr:1299,seller:"Meera Nair",college:"VIT Chennai",image:"./images/city-chennai.jpg",stack:["Power BI","Excel","SQL","Data Modeling"],deliveryDays:3,deliverables:["Clean star-schema data model","Interactive 4-page PBIX dashboard","SQL cleaning scripts","30-min handover walkthrough"],summary:"Turn raw college survey or operations CSV data into a clean, presentation-ready Power BI dashboard with DAX measures.",salesCount:11},{id:"mkt-5",type:"service",title:"Full-Stack MERN / Spring Boot Capstone Setup & Deploy",category:"Full-Stack",priceInr:2999,seller:"Karthik Reddy",college:"IIIT Hyderabad",image:"./images/city-hyderabad.jpg",stack:["Java","Spring Boot","React.js","REST APIs"],deliveryDays:5,deliverables:["Auth + MFA boilerplate integration","REST API docs (OpenAPI)","Live deployment setup + env guide","Code review session"],summary:"Peer mentorship and deployment contract to get your existing full-stack project cleanly structured, tested, and hosted live.",salesCount:8},{id:"mkt-6",type:"project",title:"Minimal UI Design System & Figma-to-React Kit",category:"Portfolio",priceInr:899,seller:"Anjali Kulkarni",college:"BMSCE Bengaluru",image:"./images/city-bengaluru.jpg",stack:["React","Tailwind CSS","Figma"],deliveryDays:0,deliverables:["18 accessible UI components","Light & dark token presets","Figma source file","MIT personal-use license"],summary:"Skip messy CSS on hackathon weekends with a crisp accessible starter library crafted for student web apps.",salesCount:19}];var uc=[{id:"mkr-arun",name:"Arun Rao",college:"Lakeview Institute of Technology",specialty:"Interactive Portfolios, AI/ML Apps & ATS Resumes",completedBuilds:9,rating:4.9,avgTurnaroundDays:4,verifiedLinks:["https://example.org/portfolio/arun","https://example.org/code/arun"],pastWorkNote:"Shipped 3D portfolio, explainable fraud-detection Streamlit app (97.8% AUC), and ATS single-column PDF pipeline."},{id:"mkr-anjali",name:"Anjali Kulkarni",college:"BMSCE Bengaluru",specialty:"Editorial Student Portfolios & Case-Study UI",completedBuilds:14,rating:4.9,avgTurnaroundDays:3,verifiedLinks:["https://github.com/anjali-ui-studio"],pastWorkNote:"Designed 14 responsive React & GitHub Pages portfolios with clean typographic hierarchy for placements."},{id:"mkr-karthik",name:"Karthik Reddy",college:"IIIT Hyderabad",specialty:"Full-Stack Developer Sites & Interactive Demos",completedBuilds:11,rating:4.8,avgTurnaroundDays:5,verifiedLinks:["https://github.com/karthik-builds"],pastWorkNote:"Specializes in integrating live GitHub README embeds, project sandbox previews, and custom domain deploys."}],dc=[{id:"brf-1",studentName:"Harika Venkatesh",college:"CBIT Hyderabad",targetRole:"Data Science & BI Intern",styleVibe:"Calm editorial with clean chart screenshots",budgetBand:"₹1,800 – ₹3,000",deadline:"2027-01-12",status:"quoting",resumeFileName:"Harika_Venkatesh_DS_2026.pdf",resumeSummary:"Final-year Data Science student skilled in Python, SQL, Power BI, and customer churn modeling. Two hackathon finalist finishes.",photosCount:2,achievementImages:[{id:"ach-1",label:"SIH 2025 Finalist Certificate",url:"./images/hero-studio.jpg"}],projectImages:[{id:"prj-1",label:"Power BI Retention Dashboard",url:"./images/city-hyderabad.jpg"}],githubLinks:["https://github.com/harika-ds/churn-analytics","https://github.com/harika-ds/sql-case-studies"],createdAt:"2h ago",quotes:[{id:"q-101",makerId:"mkr-anjali",makerName:"Anjali Kulkarni",makerCollege:"BMSCE Bengaluru",completedBuilds:14,rating:4.9,priceInr:2200,deliveryDays:4,pastWorkUrl:"https://github.com/anjali-ui-studio",deliverables:"Responsive editorial portfolio, achievement lightbox, embedded Power BI gallery, GitHub Pages deploy & mobile QA.",note:"I have built 5 data-analyst portfolios with clean screenshot case studies and fast load times."},{id:"q-102",makerId:"mkr-arun",makerName:"Arun Rao",makerCollege:"Lakeview Institute of Technology",completedBuilds:9,rating:4.9,priceInr:2499,deliveryDays:4,pastWorkUrl:"https://example.org/portfolio/arun",deliverables:"Custom portfolio site, matching single-column ATS PDF resume with clickable links, GitHub Pages CI & 2 revisions.",note:"Can polish your churn model writeup and attach a recruiter-friendly ATS resume alongside the live site."}]},{id:"brf-2",studentName:"Pranav Sharma",college:"VIT Vellore",targetRole:"Full-Stack Java / Cloud Fresher",styleVibe:"Minimal technical dark-slate showcase",budgetBand:"₹2,500 – ₹4,000",deadline:"2027-01-18",status:"open",resumeFileName:"Pranav_Sharma_SDE_2026.pdf",resumeSummary:"Built Spring Boot + React inventory app, AWS Lambda scraper, and earned AWS Cloud Practitioner cert.",photosCount:1,achievementImages:[{id:"ach-2",label:"AWS Cloud Practitioner Badge",url:"./images/twinny-vault.jpg"}],projectImages:[{id:"prj-2",label:"Inventory App Architecture",url:"./images/city-bengaluru.jpg"}],githubLinks:["https://github.com/pranav-dev/spring-inventory","https://github.com/pranav-dev/lambda-ingest"],createdAt:"5h ago",quotes:[]}],ho=[{id:"fy-1",title:"Explainable Multi-Modal Fraud Detection for UPI & E-Commerce",domain:"AI / ML",publicationTarget:"IEEE / Scopus Ready",durationWeeks:"6–8 weeks",guideEstimate:"₹8,500 – ₹14,000",image:"./images/twinny-vault.jpg",stack:["Python","TensorFlow","XGBoost","SHAP","Streamlit"],novelty:"Combines imbalanced transaction ensembles with real-time counterfactual SHAP explanations and latency benchmarking.",deliverables:["Original preprocessing & experiment pipeline","Ablation & ROC-AUC evaluation tables","LaTeX IEEE paper template mentorship","Full code walkthrough for viva defense"]},{id:"fy-2",title:"Containerized AI Agent Evaluation & Safety Benchmark Harness",domain:"AI Systems",publicationTarget:"IEEE / Springer Ready",durationWeeks:"7–9 weeks",guideEstimate:"₹10,000 – ₹16,500",image:"./images/city-pune.jpg",stack:["Python","Docker","Linux","Automated Testing"],novelty:"Reproducible Worker + Verifier evaluation harness isolating tool-using LLM agents inside deterministic Debian/Docker sandboxes.",deliverables:["Isolated Docker task suite","Deterministic grading engine","Failure-mode taxonomy report","Viva Q&A defense prep"]},{id:"fy-3",title:"Edge IoT Cold-Chain Anomaly Detection with Lightweight TinyML",domain:"IoT & Embedded",publicationTarget:"Scopus / Journal Ready",durationWeeks:"8–10 weeks",guideEstimate:"₹9,500 – ₹15,500",image:"./images/city-chennai.jpg",stack:["Python","MQTT","TinyML","ESP32 / Simulator","React"],novelty:"Compares quantized anomaly models running on constrained edge devices against cloud baselines using energy & latency metrics.",deliverables:["Edge telemetry simulator / firmware guide","Quantized model benchmarks","Real-time alert dashboard","Paper architecture diagrams"]},{id:"fy-4",title:"Zero-Trust RBAC & Phishing Telemetry Portal for Campus Networks",domain:"Cybersecurity",publicationTarget:"IEEE / Capstone Ready",durationWeeks:"6–8 weeks",guideEstimate:"₹7,500 – ₹12,500",image:"./images/city-mumbai.jpg",stack:["Java","Spring Boot","React.js","PostgreSQL","Docker"],novelty:"Role-scoped audit logging, MFA simulation, and live URL heuristic scoring validated on synthetic campus attack logs.",deliverables:["Hardened Spring Boot API + MFA","Audit log dashboard","Threat-model evaluation matrix","Mentor walkthrough sessions"]},{id:"fy-5",title:"Medical Triage Imaging Assistant with Uncertainty Calibration",domain:"Healthcare AI",publicationTarget:"Scopus / Springer Ready",durationWeeks:"8–10 weeks",guideEstimate:"₹11,000 – ₹18,000",image:"./images/city-delhi.jpg",stack:["Python","PyTorch","Grad-CAM","FastAPI","React"],novelty:"Adds Monte Carlo dropout confidence intervals and Grad-CAM heatmaps on public benchmark datasets to flag uncertain predictions.",deliverables:["Calibrated training notebook (public dataset)","Grad-CAM visual explainer UI","Confusion matrix & calibration plots","Publication figures & review"]},{id:"fy-6",title:"Smart Operations Digital Twin & Resource Scheduler for Airports",domain:"Data & Full-Stack",publicationTarget:"College Capstone / IEEE",durationWeeks:"5–7 weeks",guideEstimate:"₹6,500 – ₹11,500",image:"./images/city-hyderabad.jpg",stack:["Power BI","Python","SQL","FastAPI","React"],novelty:"Simulates gate/staff scheduling bottlenecks using historical turnaround data and compares greedy vs constraint-based allocation.",deliverables:["Star-schema SQL & synthetic simulator","Interactive operations dashboard","Optimization benchmark chart","Deployment & viva pack"]}],fc=[{id:"req-1",teamName:"Team Delta-4",college:"Lakeview Institute of Technology",department:"Data Science",teamSize:4,trackType:"Existing Track",title:"Explainable Multi-Modal Fraud Detection for UPI & E-Commerce",publicationTarget:"IEEE / Scopus Ready",deadline:"2027-03-20",requirements:"Need imbalanced dataset experiments (SMOTE vs Focal Loss), interactive demo UI for guide review, and IEEE paper diagram guidance.",status:"quoted",createdAt:"Yesterday",constructorQuote:{architect:"Koluvu Constructor Team (ML Systems Lead)",priceInr:12e3,durationWeeks:7,breakdown:[{item:"Dataset curation, SMOTE/Focal experiments & ablation",amount:4e3},{item:"Hybrid model training + SHAP explainable web UI",amount:4500},{item:"IEEE figures, reproducibility README & 3 viva walkthroughs",amount:3500}],note:"Includes weekly Sunday sprint demos so every team member understands and presents every module independently."}}],cc=[{id:"esc-1",kind:"Portfolio Commission",title:"Custom Portfolio for Aarav Mehta (AI Intern)",counterparty:"Anjali Kulkarni (Verified Qualifier)",totalInr:2500,stage:"staging-review",stagingUrl:"https://preview.koluvu.example/aarav-v1 (watermarked demo)",updatedAt:"Dec 28, 2026"}],ox=ho.map(e=>({id:e.id,type:"project",title:e.title,category:e.domain,priceInr:8500,image:e.image,stack:e.stack}));var pc=`*, ::before, ::after {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x:  ;
  --tw-pan-y:  ;
  --tw-pinch-zoom:  ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position:  ;
  --tw-gradient-via-position:  ;
  --tw-gradient-to-position:  ;
  --tw-ordinal:  ;
  --tw-slashed-zero:  ;
  --tw-numeric-figure:  ;
  --tw-numeric-spacing:  ;
  --tw-numeric-fraction:  ;
  --tw-ring-inset:  ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur:  ;
  --tw-brightness:  ;
  --tw-contrast:  ;
  --tw-grayscale:  ;
  --tw-hue-rotate:  ;
  --tw-invert:  ;
  --tw-saturate:  ;
  --tw-sepia:  ;
  --tw-drop-shadow:  ;
  --tw-backdrop-blur:  ;
  --tw-backdrop-brightness:  ;
  --tw-backdrop-contrast:  ;
  --tw-backdrop-grayscale:  ;
  --tw-backdrop-hue-rotate:  ;
  --tw-backdrop-invert:  ;
  --tw-backdrop-opacity:  ;
  --tw-backdrop-saturate:  ;
  --tw-backdrop-sepia:  ;
  --tw-contain-size:  ;
  --tw-contain-layout:  ;
  --tw-contain-paint:  ;
  --tw-contain-style:  ;
}

::backdrop {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x:  ;
  --tw-pan-y:  ;
  --tw-pinch-zoom:  ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position:  ;
  --tw-gradient-via-position:  ;
  --tw-gradient-to-position:  ;
  --tw-ordinal:  ;
  --tw-slashed-zero:  ;
  --tw-numeric-figure:  ;
  --tw-numeric-spacing:  ;
  --tw-numeric-fraction:  ;
  --tw-ring-inset:  ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur:  ;
  --tw-brightness:  ;
  --tw-contrast:  ;
  --tw-grayscale:  ;
  --tw-hue-rotate:  ;
  --tw-invert:  ;
  --tw-saturate:  ;
  --tw-sepia:  ;
  --tw-drop-shadow:  ;
  --tw-backdrop-blur:  ;
  --tw-backdrop-brightness:  ;
  --tw-backdrop-contrast:  ;
  --tw-backdrop-grayscale:  ;
  --tw-backdrop-hue-rotate:  ;
  --tw-backdrop-invert:  ;
  --tw-backdrop-opacity:  ;
  --tw-backdrop-saturate:  ;
  --tw-backdrop-sepia:  ;
  --tw-contain-size:  ;
  --tw-contain-layout:  ;
  --tw-contain-paint:  ;
  --tw-contain-style:  ;
}/*
! tailwindcss v3.4.19 | MIT License | https://tailwindcss.com
*//*
1. Prevent padding and border from affecting element width. (https://github.com/mozdevs/cssremedy/issues/4)
2. Allow adding a border to an element by just adding a border-width. (https://github.com/tailwindcss/tailwindcss/pull/116)
*/

*,
::before,
::after {
  box-sizing: border-box; /* 1 */
  border-width: 0; /* 2 */
  border-style: solid; /* 2 */
  border-color: #e5e7eb; /* 2 */
}

::before,
::after {
  --tw-content: '';
}

/*
1. Use a consistent sensible line-height in all browsers.
2. Prevent adjustments of font size after orientation changes in iOS.
3. Use a more readable tab size.
4. Use the user's configured \`sans\` font-family by default.
5. Use the user's configured \`sans\` font-feature-settings by default.
6. Use the user's configured \`sans\` font-variation-settings by default.
7. Disable tap highlights on iOS
*/

html,
:host {
  line-height: 1.5; /* 1 */
  -webkit-text-size-adjust: 100%; /* 2 */
  -moz-tab-size: 4; /* 3 */
  tab-size: 4; /* 3 */
  font-family: Manrope, system-ui, sans-serif; /* 4 */
  font-feature-settings: normal; /* 5 */
  font-variation-settings: normal; /* 6 */
  -webkit-tap-highlight-color: transparent; /* 7 */
}

/*
1. Remove the margin in all browsers.
2. Inherit line-height from \`html\` so users can set them as a class directly on the \`html\` element.
*/

body {
  margin: 0; /* 1 */
  line-height: inherit; /* 2 */
}

/*
1. Add the correct height in Firefox.
2. Correct the inheritance of border color in Firefox. (https://bugzilla.mozilla.org/show_bug.cgi?id=190655)
3. Ensure horizontal rules are visible by default.
*/

hr {
  height: 0; /* 1 */
  color: inherit; /* 2 */
  border-top-width: 1px; /* 3 */
}

/*
Add the correct text decoration in Chrome, Edge, and Safari.
*/

abbr:where([title]) {
  text-decoration: underline dotted;
}

/*
Remove the default font size and weight for headings.
*/

h1,
h2,
h3,
h4,
h5,
h6 {
  font-size: inherit;
  font-weight: inherit;
}

/*
Reset links to optimize for opt-in styling instead of opt-out.
*/

a {
  color: inherit;
  text-decoration: inherit;
}

/*
Add the correct font weight in Edge and Safari.
*/

b,
strong {
  font-weight: bolder;
}

/*
1. Use the user's configured \`mono\` font-family by default.
2. Use the user's configured \`mono\` font-feature-settings by default.
3. Use the user's configured \`mono\` font-variation-settings by default.
4. Correct the odd \`em\` font sizing in all browsers.
*/

code,
kbd,
samp,
pre {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; /* 1 */
  font-feature-settings: normal; /* 2 */
  font-variation-settings: normal; /* 3 */
  font-size: 1em; /* 4 */
}

/*
Add the correct font size in all browsers.
*/

small {
  font-size: 80%;
}

/*
Prevent \`sub\` and \`sup\` elements from affecting the line height in all browsers.
*/

sub,
sup {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

sub {
  bottom: -0.25em;
}

sup {
  top: -0.5em;
}

/*
1. Remove text indentation from table contents in Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=999088, https://bugs.webkit.org/show_bug.cgi?id=201297)
2. Correct table border color inheritance in all Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=935729, https://bugs.webkit.org/show_bug.cgi?id=195016)
3. Remove gaps between table borders by default.
*/

table {
  text-indent: 0; /* 1 */
  border-color: inherit; /* 2 */
  border-collapse: collapse; /* 3 */
}

/*
1. Change the font styles in all browsers.
2. Remove the margin in Firefox and Safari.
3. Remove default padding in all browsers.
*/

button,
input,
optgroup,
select,
textarea {
  font-family: inherit; /* 1 */
  font-feature-settings: inherit; /* 1 */
  font-variation-settings: inherit; /* 1 */
  font-size: 100%; /* 1 */
  font-weight: inherit; /* 1 */
  line-height: inherit; /* 1 */
  letter-spacing: inherit; /* 1 */
  color: inherit; /* 1 */
  margin: 0; /* 2 */
  padding: 0; /* 3 */
}

/*
Remove the inheritance of text transform in Edge and Firefox.
*/

button,
select {
  text-transform: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Remove default button styles.
*/

button,
input:where([type='button']),
input:where([type='reset']),
input:where([type='submit']) {
  -webkit-appearance: button; /* 1 */
  background-color: transparent; /* 2 */
  background-image: none; /* 2 */
}

/*
Use the modern Firefox focus style for all focusable elements.
*/

:-moz-focusring {
  outline: auto;
}

/*
Remove the additional \`:invalid\` styles in Firefox. (https://github.com/mozilla/gecko-dev/blob/2f9eacd9d3d995c937b4251a5557d95d494c9be1/layout/style/res/forms.css#L728-L737)
*/

:-moz-ui-invalid {
  box-shadow: none;
}

/*
Add the correct vertical alignment in Chrome and Firefox.
*/

progress {
  vertical-align: baseline;
}

/*
Correct the cursor style of increment and decrement buttons in Safari.
*/

::-webkit-inner-spin-button,
::-webkit-outer-spin-button {
  height: auto;
}

/*
1. Correct the odd appearance in Chrome and Safari.
2. Correct the outline style in Safari.
*/

[type='search'] {
  -webkit-appearance: textfield; /* 1 */
  outline-offset: -2px; /* 2 */
}

/*
Remove the inner padding in Chrome and Safari on macOS.
*/

::-webkit-search-decoration {
  -webkit-appearance: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Change font properties to \`inherit\` in Safari.
*/

::-webkit-file-upload-button {
  -webkit-appearance: button; /* 1 */
  font: inherit; /* 2 */
}

/*
Add the correct display in Chrome and Safari.
*/

summary {
  display: list-item;
}

/*
Removes the default spacing and border for appropriate elements.
*/

blockquote,
dl,
dd,
h1,
h2,
h3,
h4,
h5,
h6,
hr,
figure,
p,
pre {
  margin: 0;
}

fieldset {
  margin: 0;
  padding: 0;
}

legend {
  padding: 0;
}

ol,
ul,
menu {
  list-style: none;
  margin: 0;
  padding: 0;
}

/*
Reset default styling for dialogs.
*/
dialog {
  padding: 0;
}

/*
Prevent resizing textareas horizontally by default.
*/

textarea {
  resize: vertical;
}

/*
1. Reset the default placeholder opacity in Firefox. (https://github.com/tailwindlabs/tailwindcss/issues/3300)
2. Set the default placeholder color to the user's configured gray 400 color.
*/

input::placeholder,
textarea::placeholder {
  opacity: 1; /* 1 */
  color: #9ca3af; /* 2 */
}

/*
Set the default cursor for buttons.
*/

button,
[role="button"] {
  cursor: pointer;
}

/*
Make sure disabled buttons don't get the pointer cursor.
*/
:disabled {
  cursor: default;
}

/*
1. Make replaced elements \`display: block\` by default. (https://github.com/mozdevs/cssremedy/issues/14)
2. Add \`vertical-align: middle\` to align replaced elements more sensibly by default. (https://github.com/jensimmons/cssremedy/issues/14#issuecomment-634934210)
   This can trigger a poorly considered lint error in some tools but is included by design.
*/

img,
svg,
video,
canvas,
audio,
iframe,
embed,
object {
  display: block; /* 1 */
  vertical-align: middle; /* 2 */
}

/*
Constrain images and videos to the parent width and preserve their intrinsic aspect ratio. (https://github.com/mozdevs/cssremedy/issues/14)
*/

img,
video {
  max-width: 100%;
  height: auto;
}

/* Make elements with the HTML hidden attribute stay hidden by default */
[hidden]:where(:not([hidden="until-found"])) {
  display: none;
}
.visible {
  visibility: visible;
}
.fixed {
  position: fixed;
}
.absolute {
  position: absolute;
}
.relative {
  position: relative;
}
.inset-0 {
  inset: 0px;
}
.left-3 {
  left: 0.75rem;
}
.right-0 {
  right: 0px;
}
.top-0 {
  top: 0px;
}
.top-3 {
  top: 0.75rem;
}
.z-10 {
  z-index: 10;
}
.z-50 {
  z-index: 50;
}
.m-auto {
  margin: auto;
}
.mx-auto {
  margin-left: auto;
  margin-right: auto;
}
.-mr-2 {
  margin-right: -0.5rem;
}
.-mt-1 {
  margin-top: -0.25rem;
}
.mb-1 {
  margin-bottom: 0.25rem;
}
.mb-2 {
  margin-bottom: 0.5rem;
}
.mb-3 {
  margin-bottom: 0.75rem;
}
.ml-auto {
  margin-left: auto;
}
.mt-0\\.5 {
  margin-top: 0.125rem;
}
.mt-1 {
  margin-top: 0.25rem;
}
.mt-1\\.5 {
  margin-top: 0.375rem;
}
.line-clamp-2 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.block {
  display: block;
}
.inline-block {
  display: inline-block;
}
.flex {
  display: flex;
}
.inline-flex {
  display: inline-flex;
}
.grid {
  display: grid;
}
.hidden {
  display: none;
}
.aspect-\\[16\\/10\\] {
  aspect-ratio: 16/10;
}
.aspect-\\[16\\/9\\] {
  aspect-ratio: 16/9;
}
.aspect-\\[21\\/9\\] {
  aspect-ratio: 21/9;
}
.h-11 {
  height: 2.75rem;
}
.h-14 {
  height: 3.5rem;
}
.h-2\\.5 {
  height: 0.625rem;
}
.h-3 {
  height: 0.75rem;
}
.h-3\\.5 {
  height: 0.875rem;
}
.h-4 {
  height: 1rem;
}
.h-5 {
  height: 1.25rem;
}
.h-full {
  height: 100%;
}
.max-h-\\[92dvh\\] {
  max-height: 92dvh;
}
.min-h-\\[36px\\] {
  min-height: 36px;
}
.min-h-\\[38px\\] {
  min-height: 38px;
}
.min-h-\\[40px\\] {
  min-height: 40px;
}
.min-h-\\[42px\\] {
  min-height: 42px;
}
.min-h-\\[44px\\] {
  min-height: 44px;
}
.min-h-\\[50px\\] {
  min-height: 50px;
}
.min-h-screen {
  min-height: 100vh;
}
.w-11 {
  width: 2.75rem;
}
.w-14 {
  width: 3.5rem;
}
.w-2\\.5 {
  width: 0.625rem;
}
.w-3 {
  width: 0.75rem;
}
.w-3\\.5 {
  width: 0.875rem;
}
.w-4 {
  width: 1rem;
}
.w-5 {
  width: 1.25rem;
}
.w-\\[calc\\(100\\%-1\\.25rem\\)\\] {
  width: calc(100% - 1.25rem);
}
.w-full {
  width: 100%;
}
.min-w-0 {
  min-width: 0px;
}
.max-w-2xl {
  max-width: 42rem;
}
.max-w-3xl {
  max-width: 48rem;
}
.max-w-7xl {
  max-width: 80rem;
}
.max-w-\\[55ch\\] {
  max-width: 55ch;
}
.max-w-lg {
  max-width: 32rem;
}
.max-w-xl {
  max-width: 36rem;
}
.flex-1 {
  flex: 1 1 0%;
}
.shrink-0 {
  flex-shrink: 0;
}
.scroll-mt-24 {
  scroll-margin-top: 6rem;
}
.list-decimal {
  list-style-type: decimal;
}
.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.flex-col {
  flex-direction: column;
}
.flex-wrap {
  flex-wrap: wrap;
}
.items-start {
  align-items: flex-start;
}
.items-center {
  align-items: center;
}
.justify-center {
  justify-content: center;
}
.justify-between {
  justify-content: space-between;
}
.gap-1 {
  gap: 0.25rem;
}
.gap-1\\.5 {
  gap: 0.375rem;
}
.gap-2 {
  gap: 0.5rem;
}
.gap-2\\.5 {
  gap: 0.625rem;
}
.gap-3 {
  gap: 0.75rem;
}
.gap-4 {
  gap: 1rem;
}
.gap-5 {
  gap: 1.25rem;
}
.gap-6 {
  gap: 1.5rem;
}
.gap-8 {
  gap: 2rem;
}
.space-y-1 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.25rem * var(--tw-space-y-reverse));
}
.space-y-1\\.5 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(0.375rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.375rem * var(--tw-space-y-reverse));
}
.space-y-10 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(2.5rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(2.5rem * var(--tw-space-y-reverse));
}
.space-y-2 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.5rem * var(--tw-space-y-reverse));
}
.space-y-2\\.5 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(0.625rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.625rem * var(--tw-space-y-reverse));
}
.space-y-3 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));
}
.space-y-4 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(1rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(1rem * var(--tw-space-y-reverse));
}
.space-y-5 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(1.25rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(1.25rem * var(--tw-space-y-reverse));
}
.space-y-6 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(1.5rem * var(--tw-space-y-reverse));
}
.space-y-8 > :not([hidden]) ~ :not([hidden]) {
  --tw-space-y-reverse: 0;
  margin-top: calc(2rem * calc(1 - var(--tw-space-y-reverse)));
  margin-bottom: calc(2rem * var(--tw-space-y-reverse));
}
.divide-y > :not([hidden]) ~ :not([hidden]) {
  --tw-divide-y-reverse: 0;
  border-top-width: calc(1px * calc(1 - var(--tw-divide-y-reverse)));
  border-bottom-width: calc(1px * var(--tw-divide-y-reverse));
}
.divide-line > :not([hidden]) ~ :not([hidden]) {
  --tw-divide-opacity: 1;
  border-color: rgb(var(--c-line) / var(--tw-divide-opacity, 1));
}
.self-start {
  align-self: flex-start;
}
.overflow-hidden {
  overflow: hidden;
}
.overflow-y-auto {
  overflow-y: auto;
}
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.whitespace-nowrap {
  white-space: nowrap;
}
.break-words {
  overflow-wrap: break-word;
}
.rounded {
  border-radius: 0.25rem;
}
.rounded-2xl {
  border-radius: 1rem;
}
.rounded-lg {
  border-radius: 0.5rem;
}
.rounded-md {
  border-radius: 0.375rem;
}
.rounded-xl {
  border-radius: 0.75rem;
}
.border {
  border-width: 1px;
}
.border-b {
  border-bottom-width: 1px;
}
.border-b-2 {
  border-bottom-width: 2px;
}
.border-l {
  border-left-width: 1px;
}
.border-t {
  border-top-width: 1px;
}
.border-dashed {
  border-style: dashed;
}
.border-brass\\/30 {
  border-color: rgb(122 84 36 / 0.3);
}
.border-crimson-border {
  --tw-border-opacity: 1;
  border-color: rgb(223 192 196 / var(--tw-border-opacity, 1));
}
.border-gold\\/40 {
  border-color: rgb(156 122 76 / 0.4);
}
.border-line {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-line) / var(--tw-border-opacity, 1));
}
.border-line-strong {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-line-strong) / var(--tw-border-opacity, 1));
}
.border-obsidian {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-hero-bg) / var(--tw-border-opacity, 1));
}
.border-obsidian-line {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-hero-line) / var(--tw-border-opacity, 1));
}
.border-pine {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-accent) / var(--tw-border-opacity, 1));
}
.border-pine-border {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-accent-border) / var(--tw-border-opacity, 1));
}
.border-transparent {
  border-color: transparent;
}
.border-verified-border {
  --tw-border-opacity: 1;
  border-color: rgb(185 203 212 / var(--tw-border-opacity, 1));
}
.border-white\\/15 {
  border-color: rgb(255 255 255 / 0.15);
}
.border-white\\/25 {
  border-color: rgb(255 255 255 / 0.25);
}
.border-white\\/30 {
  border-color: rgb(255 255 255 / 0.3);
}
.bg-brass-tint {
  --tw-bg-opacity: 1;
  background-color: rgb(244 237 226 / var(--tw-bg-opacity, 1));
}
.bg-canvas {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-canvas) / var(--tw-bg-opacity, 1));
}
.bg-crimson-tint {
  --tw-bg-opacity: 1;
  background-color: rgb(246 234 235 / var(--tw-bg-opacity, 1));
}
.bg-gold-soft {
  --tw-bg-opacity: 1;
  background-color: rgb(242 236 225 / var(--tw-bg-opacity, 1));
}
.bg-moss {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-hero-accent) / var(--tw-bg-opacity, 1));
}
.bg-obsidian {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-hero-bg) / var(--tw-bg-opacity, 1));
}
.bg-obsidian-soft {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-hero-soft) / var(--tw-bg-opacity, 1));
}
.bg-obsidian\\/50 {
  background-color: rgb(var(--c-hero-bg) / 0.5);
}
.bg-obsidian\\/80 {
  background-color: rgb(var(--c-hero-bg) / 0.8);
}
.bg-obsidian\\/90 {
  background-color: rgb(var(--c-hero-bg) / 0.9);
}
.bg-pine {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-accent) / var(--tw-bg-opacity, 1));
}
.bg-pine-tint {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-accent-tint) / var(--tw-bg-opacity, 1));
}
.bg-surface {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-surface) / var(--tw-bg-opacity, 1));
}
.bg-transparent {
  background-color: transparent;
}
.bg-verified {
  --tw-bg-opacity: 1;
  background-color: rgb(39 76 94 / var(--tw-bg-opacity, 1));
}
.bg-verified-tint {
  --tw-bg-opacity: 1;
  background-color: rgb(233 240 243 / var(--tw-bg-opacity, 1));
}
.object-cover {
  object-fit: cover;
}
.p-0\\.5 {
  padding: 0.125rem;
}
.p-1 {
  padding: 0.25rem;
}
.p-2\\.5 {
  padding: 0.625rem;
}
.p-3 {
  padding: 0.75rem;
}
.p-3\\.5 {
  padding: 0.875rem;
}
.p-4 {
  padding: 1rem;
}
.p-5 {
  padding: 1.25rem;
}
.p-6 {
  padding: 1.5rem;
}
.px-1 {
  padding-left: 0.25rem;
  padding-right: 0.25rem;
}
.px-2 {
  padding-left: 0.5rem;
  padding-right: 0.5rem;
}
.px-2\\.5 {
  padding-left: 0.625rem;
  padding-right: 0.625rem;
}
.px-3 {
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}
.px-3\\.5 {
  padding-left: 0.875rem;
  padding-right: 0.875rem;
}
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.px-5 {
  padding-left: 1.25rem;
  padding-right: 1.25rem;
}
.px-6 {
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}
.py-0\\.5 {
  padding-top: 0.125rem;
  padding-bottom: 0.125rem;
}
.py-1 {
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}
.py-1\\.5 {
  padding-top: 0.375rem;
  padding-bottom: 0.375rem;
}
.py-12 {
  padding-top: 3rem;
  padding-bottom: 3rem;
}
.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}
.py-2\\.5 {
  padding-top: 0.625rem;
  padding-bottom: 0.625rem;
}
.py-3 {
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}
.py-3\\.5 {
  padding-top: 0.875rem;
  padding-bottom: 0.875rem;
}
.py-4 {
  padding-top: 1rem;
  padding-bottom: 1rem;
}
.py-6 {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}
.pb-10 {
  padding-bottom: 2.5rem;
}
.pb-4 {
  padding-bottom: 1rem;
}
.pl-5 {
  padding-left: 1.25rem;
}
.pt-1 {
  padding-top: 0.25rem;
}
.pt-2 {
  padding-top: 0.5rem;
}
.pt-3 {
  padding-top: 0.75rem;
}
.pt-4 {
  padding-top: 1rem;
}
.pt-5 {
  padding-top: 1.25rem;
}
.pt-6 {
  padding-top: 1.5rem;
}
.text-left {
  text-align: left;
}
.text-right {
  text-align: right;
}
.text-2xl {
  font-size: 1.5rem;
  line-height: 2rem;
}
.text-3xl {
  font-size: 1.875rem;
  line-height: 2.25rem;
}
.text-4xl {
  font-size: 2.25rem;
  line-height: 2.5rem;
}
.text-\\[10px\\] {
  font-size: 10px;
}
.text-\\[11px\\] {
  font-size: 11px;
}
.text-base {
  font-size: 1rem;
  line-height: 1.5rem;
}
.text-lg {
  font-size: 1.125rem;
  line-height: 1.75rem;
}
.text-sm {
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.text-xl {
  font-size: 1.25rem;
  line-height: 1.75rem;
}
.text-xs {
  font-size: 0.75rem;
  line-height: 1rem;
}
.font-bold {
  font-weight: 700;
}
.font-medium {
  font-weight: 500;
}
.font-normal {
  font-weight: 400;
}
.font-semibold {
  font-weight: 600;
}
.uppercase {
  text-transform: uppercase;
}
.italic {
  font-style: italic;
}
.leading-\\[1\\.06\\] {
  line-height: 1.06;
}
.leading-relaxed {
  line-height: 1.625;
}
.leading-snug {
  line-height: 1.375;
}
.leading-tight {
  line-height: 1.25;
}
.tracking-widest {
  letter-spacing: 0.1em;
}
.text-brass {
  --tw-text-opacity: 1;
  color: rgb(122 84 36 / var(--tw-text-opacity, 1));
}
.text-crimson {
  --tw-text-opacity: 1;
  color: rgb(140 29 44 / var(--tw-text-opacity, 1));
}
.text-gold-deep {
  --tw-text-opacity: 1;
  color: rgb(108 81 45 / var(--tw-text-opacity, 1));
}
.text-ink {
  --tw-text-opacity: 1;
  color: rgb(var(--c-ink) / var(--tw-text-opacity, 1));
}
.text-ink-secondary {
  --tw-text-opacity: 1;
  color: rgb(var(--c-ink-secondary) / var(--tw-text-opacity, 1));
}
.text-ink-tertiary {
  --tw-text-opacity: 1;
  color: rgb(var(--c-ink-tertiary) / var(--tw-text-opacity, 1));
}
.text-moss {
  --tw-text-opacity: 1;
  color: rgb(var(--c-hero-accent) / var(--tw-text-opacity, 1));
}
.text-obsidian {
  --tw-text-opacity: 1;
  color: rgb(var(--c-hero-bg) / var(--tw-text-opacity, 1));
}
.text-pine {
  --tw-text-opacity: 1;
  color: rgb(var(--c-accent) / var(--tw-text-opacity, 1));
}
.text-verified {
  --tw-text-opacity: 1;
  color: rgb(39 76 94 / var(--tw-text-opacity, 1));
}
.text-white {
  --tw-text-opacity: 1;
  color: rgb(255 255 255 / var(--tw-text-opacity, 1));
}
.text-white\\/75 {
  color: rgb(255 255 255 / 0.75);
}
.text-white\\/80 {
  color: rgb(255 255 255 / 0.8);
}
.underline {
  text-decoration-line: underline;
}
.shadow {
  --tw-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  --tw-shadow-colored: 0 1px 3px 0 var(--tw-shadow-color), 0 1px 2px -1px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.shadow-drawer {
  --tw-shadow: -12px 0 36px rgba(28, 36, 43, 0.14);
  --tw-shadow-colored: -12px 0 36px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.shadow-sheet {
  --tw-shadow: 0 18px 48px rgba(28, 36, 43, 0.20);
  --tw-shadow-colored: 0 18px 48px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.filter {
  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);
}
.backdrop-blur {
  --tw-backdrop-blur: blur(8px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
}
.backdrop-blur-\\[2px\\] {
  --tw-backdrop-blur: blur(2px);
  -webkit-backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);
}
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
.transition-colors {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
.duration-300 {
  transition-duration: 300ms;
}

/* Brand-distinctive, non-AI tonal palettes:
   - Zero purple/blue gradients, zero electric-on-black, zero cream+terracotta, zero AI green.
   - Zero pure #000000 or sterile #FFFFFF wireframes.
   - One restrained brand accent in 3 flat shades (base, hover, tint/border) per theme. */

:host {
  /* Default: Oxblood & Cool Architectural Mist (editorial monograph, press & rail aesthetic) */
  --c-hero-bg: 28 36 43;         /* Deep slate charcoal #1C242B */
  --c-hero-soft: 37 48 58;       /* Elevated slate #25303A */
  --c-hero-line: 53 68 82;       /* Slate hairline #354452 */
  --c-hero-accent: 230 211 179;  /* Muted antique parchment #E6D3B3 (flat, calm, zero neon) */
  --c-hero-accent-hover: 214 192 156;
  --c-canvas: 236 239 242;       /* Cool mist paper #ECEFF2 */
  --c-surface: 248 249 250;      /* Soft porcelain card #F8F9FA */
  --c-muted: 224 228 233;        /* Tinted recess well #E0E4E9 */
  --c-ink: 28 36 43;             /* Slate ink #1C242B */
  --c-ink-secondary: 70 83 94;   /* Mid slate #46535E */
  --c-ink-tertiary: 97 112 125;  /* Muted slate #61707D */
  --c-line: 203 210 217;         /* Hairline border #CBD2D9 */
  --c-line-strong: 174 183 194;  /* Crisp border #AEB7C2 */
  --c-accent: 140 29 44;         /* Single accent: Heritage Oxblood #8C1D2C */
  --c-accent-hover: 107 20 32;   /* Shade 2: Deep Oxblood #6B1420 */
  --c-accent-tint: 245 235 236;  /* Shade 3: Soft Oxblood Tint #F5EBEC */
  --c-accent-border: 223 195 199;
}

/* Shared by the Studio shadow root and the stand-alone guided demo. */
:host {
  display: block;
  font: 400 16px/1.55 Manrope, system-ui, sans-serif;
  letter-spacing: normal;
  color: rgb(var(--c-ink));
  overflow-wrap: anywhere;
  -webkit-font-smoothing: antialiased;
  --c-hero-bg: 25 26 31;
  --c-hero-accent: 255 191 158;
  --c-canvas: 247 247 245;
  --c-surface: 255 255 255;
  --c-muted: 237 238 235;
  --c-ink: 25 26 31;
  --c-ink-secondary: 78 81 88;
  --c-ink-tertiary: 96 99 106;
  --c-line: 226 227 224;
  --c-line-strong: 184 186 186;
  --c-accent: 172 48 22;
  --c-accent-hover: 139 39 19;
  --c-accent-tint: 255 237 228;
  --c-accent-border: 246 188 162;
  --studio-accent: #ff623d;
  --studio-edge: #191a1f;
}
:host-context([data-theme="dark"]) {
  --c-canvas: 18 19 21;
  --c-surface: 29 30 34;
  --c-ink: 246 245 243;
  --c-ink-secondary: 215 219 223;
  --c-ink-tertiary: 179 181 188;
  --c-line: 54 56 61;
  --c-line-strong: 80 83 90;
  --c-muted: 40 42 47;
  --c-accent-tint: 57 40 37;
  --c-accent-border: 148 79 63;
  --studio-edge: #494c53;
  color-scheme: dark;
}
:host-context([data-theme="dark"]) .text-pine {color:#ffad91}
:host-context([data-theme="dark"]) .bg-pine.text-white {color:white}
:host-context([data-theme="dark"]) :is(.bg-brass-tint,.bg-verified-tint,.bg-gold-soft) {
  --c-ink: 28 36 43;
  --c-ink-secondary: 70 83 94;
}
.font-editorial {
  font-family: Manrope, system-ui, sans-serif;
  font-weight:750;
  line-height:1.18;
  letter-spacing: -.035em;
  text-wrap: balance;
}
.font-editorial.text-xl {font-size:1.25rem}
.font-editorial.text-2xl {font-size:clamp(1.28rem,2vw,1.5rem)}
.font-editorial.text-3xl {font-size:clamp(1.55rem,2.4vw,2rem)}
.font-metric {font-family:inherit;font-variant-numeric:tabular-nums}
.font-editorial.font-metric {font-family:Manrope,system-ui,sans-serif}
.text-xs {font-size:.8125rem;line-height:1.5}
.text-\\[11px\\], .text-\\[10px\\] {font-size:.75rem;line-height:1.45}
:where(button,input,textarea,select) {font-family:inherit}
.pb-safe {padding-bottom:max(24px,env(safe-area-inset-bottom,0px))}
.chip-scroll {overflow-x:auto}
[role=presentation] {z-index:10020}
input, select, textarea, .grid > *, .flex > * {min-width:0;max-width:100%}
:focus-visible {outline:3px solid var(--navy,#344788);outline-offset:3px}
.notice:not(:empty) {position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:10040;padding:14px 20px;width:max-content;max-width:88vw;border-radius:12px;background:#191a1f;border:1px solid #95a1ac;color:white;font-size:14px;pointer-events:none}

/* Follow the employer page's measure, headline scale and image treatment. */
.studio-hero {
  background:rgb(var(--c-muted));
  color:rgb(var(--c-ink));
  border-bottom:1px solid rgb(var(--c-line));
}
.studio-lead, .studio-content, .mk .mk-wrap {
  width:min(1200px,calc(100% - 40px));
  padding-inline:0;
  margin-inline:auto;
}
.studio-hero .studio-lead {
  display:grid;
  grid-template-columns:minmax(0,1.38fr) minmax(0,1fr);
  align-items:center;
  gap:clamp(28px,4vw,60px);
  padding-block:clamp(36px,3.6vw,56px);
}
.studio-lead > div:first-child {min-width:0}
.studio-hero .studio-label {
  display:block;
  color:rgb(var(--c-ink-secondary));
  font-size:.8125rem;
  font-weight:700;
  letter-spacing:.085em;
  text-transform:uppercase;
}
.studio-hero h1 {
  margin:14px 0 0;
  font:800 clamp(2.375rem,4.25vw,3.75rem)/1.08 Manrope,system-ui,sans-serif;
  letter-spacing:-.045em;
  color:inherit;
  text-wrap:balance;
}
.studio-intro {
  color:rgb(var(--c-ink-secondary));
  font-size:clamp(1rem,1.4vw,1.1875rem);
  line-height:1.55;
  margin:16px 0 0;
  max-width:55ch;
}
.studio-hero .studio-actions {
  display:flex;
  flex-wrap:wrap;
  gap:10px;
  margin-top:22px;
  padding:0;
}
.studio-hero .studio-actions button {
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:10px 17px;
  border:1px solid rgb(var(--c-line-strong));
  background:rgb(var(--c-surface));
  color:rgb(var(--c-ink));
  border-radius:32px;
  min-height:48px;
  font:700 .9rem/1.35 Manrope,system-ui,sans-serif;
}
.studio-hero .studio-actions button:first-child {background:var(--studio-accent);border-color:transparent;color:#160e0c}
.studio-hero .studio-actions button:hover {filter:brightness(.95)}
.studio-disclaimer {color:rgb(var(--c-ink-tertiary));font-size:.875rem;line-height:1.5;margin-top:16px}
.studio-hero .studio-guide {
  display:inline-flex;
  align-items:center;
  gap:6px;
  margin-top:5px;
  min-height:36px;
  font-size:.9375rem;
  font-weight:700;
  text-decoration:underline;
  text-underline-offset:4px;
}
.studio-guide:hover {color:var(--verm-dark,#ac3016)}
.studio-visual {display:block}
.studio-visual > div,.studio-lead > img {
  width:100%;
  border:2px solid var(--studio-edge);
  border-radius:22px;
  box-shadow:6px 6px 0 var(--studio-edge);
  aspect-ratio:1.45;
  object-fit:cover;
}
.studio-tabs {scroll-margin-top:84px}
.studio-tabs button {font-weight:650;min-height:52px;font-size:.98rem;line-height:1.35}
.studio-tabs [aria-selected=true] {border-color:var(--studio-accent);border-radius:10px 10px 0 0;font-weight:750}
.studio-content :is(h2,h3) + p {margin-top:6px}
.studio-content :is(.rounded-xl,.rounded-lg).bg-surface {border-radius:16px}
.studio-content :is(button,a).bg-pine.text-white,
[role=dialog] button.bg-pine.text-white {border-radius:28px;font-weight:700;min-height:42px;background:#191a1f}
.studio-content button.bg-pine.text-white:hover,[role=dialog] button.bg-pine.text-white:hover {background:#34363c}
:host-context([data-theme=dark]) :is(.studio-content,[role=dialog]) button.bg-pine.text-white {background:#f6f5f3;color:#191a1f}
.catalog-filters {flex:1 1 auto;justify-content:flex-end}
.catalog-filters > div {flex:1 1 170px;max-width:300px}
.catalog-filters > div:focus-within {outline:2px solid var(--navy,#344788);outline-offset:2px}
.catalog-filters > * {min-height:44px;font-size:.875rem}
.catalog-filters input {min-width:0}
.catalog-filters svg {flex-shrink:0}
@media(max-width:1140px){
  .catalog-toolbar {flex-direction:column;align-items:stretch}
  .catalog-filters > div {max-width:none}
  .studio-hero .studio-actions button {padding-inline:11px;font-size:.875rem}
}
@media(max-width:960px){
  .studio-hero .studio-lead {grid-template-columns:1fr}
  .studio-visual,.studio-lead > img {display:none}
  .studio-hero h1 {font-size:clamp(2rem,6vw,3.5rem)}
}
@media(max-width:767px){
  input:not([type=file]),select,textarea {font-size:16px}
  .notice:not(:empty) {bottom:calc(80px + env(safe-area-inset-bottom,0px))}
  .chip-scroll {flex-wrap:wrap}
  .flex > svg {flex-shrink:0}
  .studio-tabs {scroll-margin-top:76px;gap:6px;border:0}
  .studio-tabs button {min-height:46px;font-size:.875rem;border:1px solid rgb(var(--c-line));background:rgb(var(--c-surface));border-radius:10px}
  .studio-tabs button[aria-selected=true] {border:1px solid rgb(var(--c-accent-border));border-radius:10px;background:rgb(var(--c-accent-tint))}
  .studio-hero .studio-lead {padding-block:28px}
  .studio-lead, .studio-content, .mk .mk-wrap {width:calc(100% - 32px)}
  .catalog-filters {display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .catalog-filters > div {grid-column:1/-1}
  .catalog-filters input,.catalog-filters select {font-size:1rem;width:100%}
  .catalog-filters select {padding-inline:6px}
  .catalog-toolbar [role=tablist] {display:grid;grid-template-columns:1fr 1.4fr}
  .catalog-toolbar [role=tablist] button {min-height:42px;padding-inline:6px}
  .catalog-toolbar [role=tablist] button:last-child {grid-column:1/-1}
}
@media(max-width:600px){
  .studio-hero h1 {font-size:clamp(1.75rem,8.3vw,2.65rem);line-height:1.12}
  .studio-hero .studio-actions {display:grid;grid-template-columns:1fr 1.3fr;gap:8px}
  .studio-hero .studio-actions button {font-size:.875rem;padding:9px 6px;min-height:46px}
  .studio-hero .studio-actions button:nth-child(3) {grid-column:1/-1}
  .studio-hero .studio-actions button svg {display:none}
  .studio-hero .studio-guide {font-size:.875rem;min-height:42px}
  .studio-disclaimer {font-size:.8125rem}
  .studio-content {padding-top:16px}
  .studio-content .tab-panel {margin-top:24px}
}
@media(max-width:359px){
  .studio-tabs button {font-size:.8125rem}
  .studio-tabs svg {display:none}
  .catalog-filters {grid-template-columns:1fr}
  .studio-hero .studio-actions button {font-size:.8125rem}
}
.mk{--base:#191a1f;--paper:#f7f7f5;--card:white;--sub:#555960;--edge:#dcdedb;--red:#ac3016;background:var(--paper);color:var(--base);min-height:100vh;font:400 16px/1.55 Manrope,system-ui,sans-serif}
.mk h2,.mk h3{font-family:inherit;letter-spacing:-.035em;font-weight:750;line-height:1.18;text-wrap:balance}
.mk h2{font-size:clamp(1.55rem,2.4vw,2rem);margin:20px 0 12px}
.mk h3{font-size:1.25rem;line-height:1.25}
.mk [role=dialog] h2{margin:0;font-size:clamp(1.25rem,2vw,1.5rem)}
.mk h4{font-weight:700}
.mk small{font-size:.875rem;color:var(--sub)}
.mk-hero a{text-decoration:underline;text-underline-offset:4px;font-size:.9rem;margin-left:5px}
.mk .mk-body{padding-bottom:110px}
.mk nav{display:flex;flex-wrap:wrap;gap:4px;justify-content:space-between;border-bottom:1px solid var(--edge);padding-top:18px;scroll-margin:85px}
.mk nav button,.mk-link{display:inline-flex;gap:7px;align-items:center;justify-content:center;min-height:44px;font-weight:650;font-size:.9375rem}
.mk nav button{padding:10px 12px;border-bottom:3px solid transparent}
.mk nav button.active,.mk nav button:hover{color:var(--red);background:#ffede4;border-bottom-color:var(--studio-accent);border-radius:10px 10px 0 0}
.mk-row,.mk-actions,.mk-filter{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.mk-row{justify-content:space-between}
.mk .mk-btn{border:1px solid transparent;background:var(--base);color:white;padding:11px 19px;border-radius:28px;font-size:.9rem;min-height:44px;font-weight:700}
.mk .mk-btn.alt{border-color:#c8cac9;background:white;color:var(--base)}
.mk button:disabled{opacity:.55;cursor:wait}
.mk button:hover{filter:brightness(.93)}
.mk-link{color:var(--red);text-decoration:underline;text-underline-offset:4px}
.mk .mk-summary{font-size:.88rem;color:var(--sub);margin:10px 0}
.mk .mk-filter{margin:14px 0}
.mk label{display:block;font-size:.925rem;font-weight:600}
.mk input,.mk textarea,.mk select{display:block;width:100%;font-size:1rem;border:1px solid #adb7c2;border-radius:10px;padding:10px 12px;background:white;color:#182335;margin-top:6px;font-weight:400}
.mk .mk-filter input{flex:1 1 320px}.mk .mk-filter select{flex:0 1 250px}
.mk select{appearance:none;padding-right:32px;background:white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 20 20'%3E%3Cpath d='M4 7l6 6 6-6' fill='none' stroke='%23232e3b' stroke-width='2'/%3E%3C/svg%3E") no-repeat right 12px center}
.mk .mk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:20px;margin:18px 0}
.mk .mk-card,.mk .mk-order,.mk .mk-empty{border:1px solid var(--edge);background:var(--card);border-radius:16px;padding:clamp(16px,2vw,26px);display:flex;flex-direction:column;gap:14px;align-items:start;overflow-wrap:anywhere}
.mk-card>.mk-row{width:100%}
.mk-card>.mk-author{margin-top:auto;color:var(--sub);font-size:.9rem}
.mk-card>.mk-row:last-of-type{padding-top:10px;border-top:1px solid var(--edge)}
.mk .mk-empty{padding:40px 24px;align-items:center;text-align:center}
.mk .mk-order{margin:18px 0;align-items:stretch}
.mk .mk-status{color:#164d49;background:#e1efec;padding:6px 13px;font-size:.9rem;border-radius:7px}
.mk .mk-history{display:grid;gap:12px;border-top:1px solid var(--edge);padding-top:18px}
.mk .mk-history>div:not(.mk-actions){border-left:2px solid var(--edge);padding-left:12px}
.mk-pair,.mk-split,.mk-parts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.mk-pair{grid-template-columns:repeat(2,minmax(0,1fr))}
.mk-split>div,.mk-parts>div{background:var(--paper);padding:14px;border-radius:8px;color:var(--sub);font-size:.9rem}
.mk-parts>div{border:1px solid var(--edge)}
.mk-parts .held,.mk-parts .released{background:#e1efec}
.mk-parts b,.mk-split b{display:block;color:var(--base);font-size:1.1rem;margin:.2em 0;font-variant-numeric:tabular-nums}
.mk p{white-space:pre-line}
.mk .mk-form{display:grid;gap:15px;padding-bottom:24px}
.mk .mk-form p{font-size:.925rem;color:var(--sub)}
.mk .mk-error,.mk .mk-warn{padding:12px 16px;border-radius:8px;font-size:.925rem;background:#ffe6e9;color:#821527}
.mk .mk-warn{background:#fff3d8;color:#734316}
.mk .review-bar{background:#eef0f6;padding:10px 0;position:sticky;top:0;z-index:20;border-bottom:1px solid var(--edge);font-size:.9rem}
.mk-switch{border:1px solid #9aa9b6;border-radius:7px;padding:8px 18px}
.mk-switch[aria-pressed=true]{background:#1c242b;color:white}
.mk [role=dialog]{background:white;color:var(--base);--c-ink:28 36 43;--c-ink-secondary:70 83 94}
@media(max-width:880px){.mk nav{display:grid;grid-template-columns:repeat(3,1fr);scroll-margin:125px;gap:6px;border:0}.mk nav button,.mk nav button.active,.mk nav button:hover{border:1px solid var(--edge);border-radius:10px}.mk nav button{background:white}.mk nav button.active{border-color:#f6bca2;background:#ffede4}.mk nav button{padding:8px;font-size:.875rem}.mk nav button:last-child{grid-column:1/-1}.mk nav svg{display:none}}
@media(max-width:560px){.mk .mk-filter select{flex-grow:1}.mk-pair{grid-template-columns:1fr}.mk-split,.mk-parts{gap:5px}.mk-split>div,.mk-parts>div{padding:9px 6px;font-size:.875rem}.mk-parts b,.mk-split b{font-size:.94rem}.mk nav{grid-template-columns:repeat(2,1fr)}.mk .mk-parts{grid-template-columns:1fr}.mk .mk-summary{gap:0}.mk .review-bar{font-size:.8rem}}
.file\\:mr-2::file-selector-button {
  margin-right: 0.5rem;
}
.file\\:mr-3::file-selector-button {
  margin-right: 0.75rem;
}
.file\\:rounded::file-selector-button {
  border-radius: 0.25rem;
}
.file\\:rounded-md::file-selector-button {
  border-radius: 0.375rem;
}
.file\\:border-0::file-selector-button {
  border-width: 0px;
}
.file\\:bg-pine-tint::file-selector-button {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-accent-tint) / var(--tw-bg-opacity, 1));
}
.file\\:px-2\\.5::file-selector-button {
  padding-left: 0.625rem;
  padding-right: 0.625rem;
}
.file\\:px-3::file-selector-button {
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}
.file\\:py-1\\.5::file-selector-button {
  padding-top: 0.375rem;
  padding-bottom: 0.375rem;
}
.file\\:py-2::file-selector-button {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}
.file\\:font-semibold::file-selector-button {
  font-weight: 600;
}
.file\\:text-pine::file-selector-button {
  --tw-text-opacity: 1;
  color: rgb(var(--c-accent) / var(--tw-text-opacity, 1));
}
.hover\\:-translate-y-0\\.5:hover {
  --tw-translate-y: -0.125rem;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.hover\\:border-line-strong:hover {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-line-strong) / var(--tw-border-opacity, 1));
}
.hover\\:border-obsidian:hover {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-hero-bg) / var(--tw-border-opacity, 1));
}
.hover\\:border-pine:hover {
  --tw-border-opacity: 1;
  border-color: rgb(var(--c-accent) / var(--tw-border-opacity, 1));
}
.hover\\:bg-crimson-tint:hover {
  --tw-bg-opacity: 1;
  background-color: rgb(246 234 235 / var(--tw-bg-opacity, 1));
}
.hover\\:bg-moss-hover:hover {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-hero-accent-hover) / var(--tw-bg-opacity, 1));
}
.hover\\:bg-muted:hover {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-muted) / var(--tw-bg-opacity, 1));
}
.hover\\:bg-pine:hover {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-accent) / var(--tw-bg-opacity, 1));
}
.hover\\:bg-pine-hover:hover {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-accent-hover) / var(--tw-bg-opacity, 1));
}
.hover\\:bg-pine-tint:hover {
  --tw-bg-opacity: 1;
  background-color: rgb(var(--c-accent-tint) / var(--tw-bg-opacity, 1));
}
.hover\\:bg-white\\/10:hover {
  background-color: rgb(255 255 255 / 0.1);
}
.hover\\:text-ink:hover {
  --tw-text-opacity: 1;
  color: rgb(var(--c-ink) / var(--tw-text-opacity, 1));
}
.hover\\:text-pine:hover {
  --tw-text-opacity: 1;
  color: rgb(var(--c-accent) / var(--tw-text-opacity, 1));
}
.hover\\:underline:hover {
  text-decoration-line: underline;
}
.hover\\:shadow-paper:hover {
  --tw-shadow: 0 1px 2px rgba(28, 36, 43, 0.05), 0 6px 18px rgba(28, 36, 43, 0.06);
  --tw-shadow-colored: 0 1px 2px var(--tw-shadow-color), 0 6px 18px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}
.focus\\:outline-none:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
}
.group:hover .group-hover\\:text-pine {
  --tw-text-opacity: 1;
  color: rgb(var(--c-accent) / var(--tw-text-opacity, 1));
}
@media (min-width: 640px) {

  .sm\\:w-\\[calc\\(100\\%-2rem\\)\\] {
    width: calc(100% - 2rem);
  }

  .sm\\:min-w-\\[220px\\] {
    min-width: 220px;
  }

  .sm\\:flex-1 {
    flex: 1 1 0%;
  }

  .sm\\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sm\\:grid-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sm\\:flex-row {
    flex-direction: row;
  }

  .sm\\:items-center {
    align-items: center;
  }

  .sm\\:p-6 {
    padding: 1.5rem;
  }

  .sm\\:p-8 {
    padding: 2rem;
  }

  .sm\\:px-6 {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }

  .sm\\:py-4 {
    padding-top: 1rem;
    padding-bottom: 1rem;
  }

  .sm\\:py-5 {
    padding-top: 1.25rem;
    padding-bottom: 1.25rem;
  }

  .sm\\:text-2xl {
    font-size: 1.5rem;
    line-height: 2rem;
  }

  .sm\\:text-4xl {
    font-size: 2.25rem;
    line-height: 2.5rem;
  }

  .sm\\:text-5xl {
    font-size: 3rem;
    line-height: 1;
  }

  .sm\\:text-base {
    font-size: 1rem;
    line-height: 1.5rem;
  }

  .sm\\:text-sm {
    font-size: 0.875rem;
    line-height: 1.25rem;
  }
}
@media (min-width: 768px) {

  .md\\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .md\\:grid-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (min-width: 1024px) {

  .lg\\:col-span-4 {
    grid-column: span 4 / span 4;
  }

  .lg\\:col-span-5 {
    grid-column: span 5 / span 5;
  }

  .lg\\:col-span-7 {
    grid-column: span 7 / span 7;
  }

  .lg\\:col-span-8 {
    grid-column: span 8 / span 8;
  }

  .lg\\:block {
    display: block;
  }

  .lg\\:grid-cols-12 {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }

  .lg\\:grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lg\\:grid-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .lg\\:grid-cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .lg\\:flex-row {
    flex-direction: row;
  }

  .lg\\:items-center {
    align-items: center;
  }

  .lg\\:py-10 {
    padding-top: 2.5rem;
    padding-bottom: 2.5rem;
  }
}
`;var f=At(gt(),1);var mc="https://studio.example.invalid",ot=e=>(e/100).toLocaleString("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:0,maximumFractionDigits:2}),Rm=e=>new Date(e).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}),Km={portfolio:"Portfolio",project:"B.Tech project"},gc=["Start work","Review a working preview","Accept delivery"],Xm={deposit:"Deposit due",building:"Work in progress",review:"Preview ready",delivery:"Awaiting delivery",handover:"Delivery ready",approval:"Awaiting final approval",releasing:"Release in progress",completed:"Completed",blocked:"Payment under review",cancelled:"Cancelled",disputed:"Dispute open"},Qm={ordered:"Order placed",accepted:"Quote accepted",preview:"Shared a preview",revision:"Requested revisions",delivery:"Shared the final work",message:"Message",file:"Shared a file",checkout:"Opened checkout",held:"Seller transfer on hold",captured:"Payment confirmed",approved:"Approved release",released:"Transfer released",completed:"Order completed",dispute:"Raised a dispute",resolved:"Withdrew the dispute",blocked:"Payment paused",cancelled:"Cancelled the order"},hc=()=>location.hash.slice(1)||"market",ps={listing:"Sell your work",brief:"Request a quote",quote:"Send your quote",order:"Confirm order",seller:"Seller profile",message:"Send message",preview:"Share preview",revision:"Request revisions",delivery:"Send delivery",dispute:"Open dispute",resolve:"Withdraw dispute",attach:"Share file",checkout:"Review payment",release:"Approve release",cancel:"Cancel order",withdraw:"Withdraw quote",close:"Close post"},cs={posts:[],mine:[],orders:[],quotes:[],mode:"off"},xc=({url:e,children:t})=>e?f.default.createElement("a",{className:"mk-link",href:e,target:"_blank",rel:"noopener noreferrer nofollow"},t):null;function jl({value:e}){let t=Math.max(0,Number(e)||0)*100,a=Math.round(t*.08);return f.default.createElement("div",{className:"mk-split"},f.default.createElement("div",null,"Buyer pays",f.default.createElement("b",null,ot(t))),f.default.createElement("div",null,"Studio fee · 8%",f.default.createElement("b",null,ot(a))),f.default.createElement("div",null,"Seller receives",f.default.createElement("b",null,ot(t-a))))}function Xe({label:e,name:t,multi:a=!1,initial:r="",...o}){return f.default.createElement("label",null,e,f.default.createElement(a?"textarea":"input",{name:t,required:!0,defaultValue:r,...o}))}function Jm({form:e,save:t,close:a,busy:r,data:o,error:l}){let{action:n,item:s={}}=e,[u,p]=(0,f.useState)(s.price?s.price/100:2500),[v]=(0,f.useState)(()=>crypto.randomUUID()),g=["listing","brief"].includes(n),x=g||n==="quote"||n==="seller",L=o.mode==="review",C=s.parts?.find(m=>!["held","released"].includes(m.status)),A=["message","preview","revision","delivery","dispute","resolve"].includes(n),E=async m=>{m.preventDefault();let c=Object.fromEntries(new FormData(m.currentTarget)),h={action:n,id:s.id,version:s.version,...c};if(x&&((g||n==="quote")&&(h={...h,id:v,days:Number(c.days),price:Number(c.price)}),g&&(h={...h,kind:n,action:"publish"}),n==="quote"&&(h.post=s.id)),n==="order"&&(h={...h,id:v,price:s.price,quote:s.post?s.id:null,post:s.post||s.id}),n==="attach"){let w=c.body;if(!w||w.size>125e4)return t(null,"Use a PNG, JPEG or PDF up to 1.25 MB.");let N=new Uint8Array(await w.arrayBuffer()),S="";for(let M=0;M<N.length;M+=16384)S+=String.fromCharCode(...N.subarray(M,M+16384));h={...h,name:w.name,type:w.type,body:btoa(S)}}await t(h)};return f.default.createElement(pt,{open:!0,onClose:a,title:ps[n],description:s.title||s.summary?.title||"",wide:x},f.default.createElement("form",{className:"mk-form",onSubmit:E},(x||n==="order")&&f.default.createElement(Xe,{label:n==="order"?"Name visible to the seller":"Display name",name:"author",minLength:2,maxLength:70,initial:o.seller?.display||(e.offline?e.who==="buyer"?"Asha":"Dev":"")}),g&&f.default.createElement(f.default.Fragment,null,f.default.createElement("label",null,"Category",f.default.createElement("select",{name:"category",defaultValue:s.category||"portfolio"},f.default.createElement("option",{value:"portfolio"},"Portfolio design & development"),f.default.createElement("option",{value:"project"},"B.Tech projects & mentoring"))),f.default.createElement(Xe,{label:"Title",name:"title",minLength:4,maxLength:110,initial:s.title,placeholder:"Responsive developer portfolio"}),f.default.createElement(Xe,{label:n==="listing"?"What’s included?":"What do you need?",name:"details",multi:!0,rows:4,initial:s.details,minLength:15,maxLength:2400,placeholder:"Describe the scope, files, revisions and delivery requirements."}),f.default.createElement(Xe,{label:"Skills and tools (optional)",name:"tags",maxLength:140,required:!1,initial:s.tags,placeholder:"React, Figma, Python"})),n==="quote"&&f.default.createElement(Xe,{label:"Your deliverables and terms",name:"terms",multi:!0,rows:4,minLength:15,maxLength:1800,placeholder:"Describe the work, included files and revisions."}),x&&f.default.createElement(Xe,{label:"Public work sample or reference (optional)",type:"url",name:"sample",initial:o.seller?.sample||"",required:!1,placeholder:"https://",maxLength:1500}),(g||n==="quote")&&f.default.createElement(f.default.Fragment,null,f.default.createElement("div",{className:"mk-pair"},f.default.createElement(Xe,{label:n==="brief"?"Budget (₹)":"Your price (₹)",name:"price",type:"number",min:199,max:1e5,initial:u,onChange:m=>p(m.target.value)}),f.default.createElement(Xe,{label:"Delivery days",type:"number",name:"days",min:1,max:365,initial:s.days||7})),f.default.createElement(jl,{value:u}),f.default.createElement("p",null,g?"Anyone can see this post. Leave out private files, contact details and credentials. ":"Only the requester will see your quote. ","Use projects as original reference material or mentorship. Follow your college’s academic integrity rules.")),n==="seller"&&f.default.createElement("p",null,"This profile is used to prefill offers. Your seller reference is ",f.default.createElement("strong",null,o.owner),". ",L?"Payouts are simulated in this review.":"The site owner must verify your Razorpay linked account before paid orders. Keep bank details and keys out of this form."),n==="order"&&f.default.createElement(f.default.Fragment,null,f.default.createElement("p",null,s.terms||s.details),f.default.createElement("strong",null,s.author," · ",s.days," days"),f.default.createElement(jl,{value:s.price/100}),f.default.createElement(Xe,{name:"note",label:"Private requirements (optional)",multi:!0,rows:3,required:!1,maxLength:1200}),f.default.createElement("p",null,"Placing an order costs nothing. ",L?"This is a review order. No money moves.":o.mode==="off"||!s.ready?"Checkout is unavailable until the merchant and seller are approved.":"The first payment is a 30% deposit.")),A&&f.default.createElement(f.default.Fragment,null,f.default.createElement(Xe,{label:n==="dispute"?"Describe the problem and the outcome you want":"Note",name:"note",initial:e.offline&&{preview:"The responsive layout and three case studies are ready for review.",delivery:"The portfolio, source files and setup guide are ready for handover.",revision:"Please make the project descriptions easier to read on small screens.",dispute:"Please confirm the delivery includes the source files.",resolve:"The missing files have been supplied."}[n]||"",multi:!0,rows:4,minLength:2,maxLength:1200}),["message","preview","delivery"].includes(n)&&f.default.createElement(Xe,{label:"HTTPS link"+(n==="message"?" (optional)":""),name:"url",type:"url",initial:e.offline&&n!=="message"?"https://studio.example/"+n:"",required:n!=="message",placeholder:"https://",maxLength:1500}),e.offline&&["preview","delivery"].includes(n)&&f.default.createElement("p",null,"The sample link opens the included portfolio offline."),n==="dispute"&&f.default.createElement("p",null,"This pauses new payment steps and release in Studio. It does not issue a refund. Discuss the issue in the order thread and contact the merchant if needed.")),n==="attach"&&f.default.createElement(f.default.Fragment,null,f.default.createElement(Xe,{name:"body",label:"PNG, JPEG or PDF up to 1.25 MB",type:"file",accept:"image/png,image/jpeg,application/pdf"}),f.default.createElement("p",null,"Only the two people in the order can download this file. Remove sensitive information first.")),n==="checkout"&&f.default.createElement(f.default.Fragment,null,f.default.createElement("h3",null,L?"Simulate ":"",ot(C.amount)),f.default.createElement("p",null,L?"Owner preview only. No funds move.":"Razorpay confirms this milestone before work continues. The seller’s transfer is held until you approve release. This is not a separate escrow account."),f.default.createElement("div",{className:"mk-split"},f.default.createElement("div",null,"Payment",f.default.createElement("b",null,ot(C.amount))),f.default.createElement("div",null,"Studio fee",f.default.createElement("b",null,ot(C.amount-C.net))),f.default.createElement("div",null,"Seller",f.default.createElement("b",null,ot(C.net))))),n==="release"&&f.default.createElement("p",null,"Confirm you have checked the final files and received everything agreed. ",L?"This simulates release.":"This authorizes release of all three seller transfers. You cannot undo this here."),["close","withdraw","cancel"].includes(n)&&f.default.createElement("p",null,"Confirm this change. The previous record will remain in the database."),l&&f.default.createElement("div",{className:"mk-error",role:"alert"},l),f.default.createElement("div",{className:"mk-actions"},f.default.createElement("button",{className:"mk-btn",disabled:r,type:"submit"},r?"Saving…":n==="checkout"?L?"Simulate payment":o.mode==="test"?"Open test checkout":"Continue to Razorpay":ps[n]),f.default.createElement("button",{type:"button",className:"mk-btn alt",onClick:a,disabled:r},"Go back"))))}function Ym({o:e,open:t,run:a,mode:r,busy:o}){let l=e.role==="buyer",n=e.status,s=e.parts.findIndex(g=>!["held","released"].includes(g.status)),u=e.parts[s],p=(g,x,L=!1)=>f.default.createElement("button",{disabled:o,className:"mk-btn"+(L?" alt":""),onClick:()=>t(g,e)},x||ps[g]),v=r!=="off"&&e.ready;return f.default.createElement("article",{className:"mk-order"},f.default.createElement("div",{className:"mk-row"},f.default.createElement("div",null,f.default.createElement("small",null,l?"Purchase from "+e.summary.author:"Sale to "+e.summary.buyer," · ",e.summary.days," days"),f.default.createElement("h3",null,e.summary.title)),f.default.createElement("b",{className:"mk-status"},Xm[n])),f.default.createElement("p",null,e.summary.terms),f.default.createElement(jl,{value:e.price/100}),f.default.createElement("div",{className:"mk-parts"},e.parts.map((g,x)=>f.default.createElement("div",{className:g.status,key:x},f.default.createElement("small",null,[30,40,30][x],"% · ",gc[x]),f.default.createElement("b",null,ot(g.amount)),f.default.createElement("span",null,g.status==="unpaid"&&g.started?"Checkout opened":g.status,g.payment?" · "+g.payment:"")))),n==="disputed"&&f.default.createElement("p",{className:"mk-error"},"New payments and release are paused. Discuss the issue below. The person who opened it can withdraw the dispute."),n==="blocked"&&f.default.createElement("p",null,"Contact the merchant about this payment. Automatic progression is paused."),!v&&n==="deposit"&&f.default.createElement("p",null,"Checkout is paused until the merchant and this seller are approved. No payment is due yet."),f.default.createElement("div",{className:"mk-actions"},l&&v&&["deposit","review","handover"].includes(n)&&u?.status==="unpaid"&&p("checkout",(r==="review"?"Simulate ":"Pay ")+ot(u.amount)),u?.started&&f.default.createElement("button",{className:"mk-btn alt",disabled:o,onClick:()=>a({id:e.id,action:"sync",version:e.version})},"Refresh payment status"),!l&&n==="building"&&p("preview"),l&&n==="review"&&!u?.started&&p("revision","Request revisions",!0),!l&&n==="delivery"&&p("delivery"),l&&["approval","releasing"].includes(n)&&p("release",n==="releasing"?"Retry release":"Approve release"),n==="deposit"&&!u?.started&&p("cancel",null,!0),!["completed","cancelled","blocked","disputed","releasing"].includes(n)&&p("dispute","Report a problem",!0),n==="disputed"&&e.history.filter(g=>g.kind==="dispute").at(-1)?.by===e.role&&p("resolve",null,!0)),f.default.createElement("section",{className:"mk-history"},f.default.createElement("h4",null,"Private order thread"),e.history.map((g,x)=>f.default.createElement("div",{key:x},f.default.createElement("small",null,Rm(g.at)," · ",g.by===e.role?"You":g.by," · ",Qm[g.kind]||g.kind),g.note&&f.default.createElement("p",null,g.note),f.default.createElement(xc,{url:g.url},"Open shared link"),g.file&&f.default.createElement("button",{type:"button",className:"mk-link",onClick:()=>a({action:"download",file:g.file,id:e.id})},"Download file"))),f.default.createElement("div",{className:"mk-actions"},p("message"),!["blocked","cancelled"].includes(n)&&p("attach",null,!0))),f.default.createElement("small",null,"Order ",e.id))}function vc({scope:e,image:t,review:a=!1,offline:r}){let[o,l]=(0,f.useState)(hc),[n,s]=(0,f.useState)(cs),[u,p]=(0,f.useState)(null),[v,g]=(0,f.useState)(""),[x,L]=(0,f.useState)(!1),[C,A]=(0,f.useState)(!1),[E,m]=(0,f.useState)(""),[c,h]=(0,f.useState)(0),[w,N]=(0,f.useState)(""),[S,M]=(0,f.useState)(""),[T,O]=(0,f.useState)(2500),[B,pe]=(0,f.useState)("buyer"),H=(0,f.useRef)(null),b=(0,f.useRef)(0),j=o==="portfolio"?"portfolio":o==="final-year"?"project":"",W=n.signedIn,$=I=>new URL(I,e).href,ka=$("api/market"),Pt=$("signin?next="+encodeURIComponent("/students")),ne=I=>{if(m(""),h(0),N(""),l(I),location.hash!=="#"+I)try{history.pushState(null,"","#"+I)}catch{location.hash=I}requestAnimationFrame(()=>H.current?.scrollIntoView({block:"start"}))},mt=async I=>{if(r)return r.send(B,I);let V=await fetch(ka,{method:"POST",headers:{"Content-Type":"application/json",...a?{"X-Review-Role":B}:{}},body:JSON.stringify(I),cache:"no-store"}),he=await V.json();if(!V.ok||he.error)throw Error(he.error||"The request could not be completed.");return he},je=async()=>{let I=++b.current;try{let V=await mt({action:"board",category:j,search:E,offset:c,kind:w});I===b.current&&(s({...cs,...V}),A(!0),g(""))}catch(V){I===b.current&&(A(!0),g(V.message))}};(0,f.useEffect)(()=>{let I=()=>{l(hc()),h(0),N(""),m("")};return window.addEventListener("hashchange",I),location.hash&&requestAnimationFrame(()=>H.current?.scrollIntoView()),()=>window.removeEventListener("hashchange",I)},[]),(0,f.useEffect)(()=>{let I=setTimeout(je,E?270:0),V=()=>{!u&&!x&&!document.hidden&&je()},he=setInterval(V,3e4);return window.addEventListener("focus",V),()=>{b.current++,clearTimeout(I),clearInterval(he),window.removeEventListener("focus",V)}},[o,B,w,c,E,!!u,x]),(0,f.useEffect)(()=>{if(!S)return;let I=setTimeout(()=>M(""),4800);return()=>clearTimeout(I)},[S]);let be=(I,V)=>{if(!W&&!a){location.assign(Pt);return}g(""),p({action:I,item:V,offline:!!r,who:B})};async function ee(I,V){if(V)return g(V);if(!x){L(!0),g("");try{let he=await mt(I);if(he.checkout){let aa=new URL(he.checkout,mc);if(aa.origin!==mc||aa.pathname!=="/pay")throw Error("Invalid checkout location.");location.assign(aa.href);return}if(I.action==="download"){let aa=new Blob([Uint8Array.from(atob(he.body),ba=>ba.charCodeAt(0))],{type:"application/octet-stream"}),Ia=document.createElement("a");Ia.href=URL.createObjectURL(aa),Ia.download=he.name,Ia.click(),setTimeout(()=>URL.revokeObjectURL(Ia.href),3e3);return}p(null);let nr={order:"orders",publish:"mine",quote:"quotes",seller:"mine",release:"orders"}[I.action];nr&&ne(nr),M(he.pending?"Payment confirmation pending. Refresh your payment status shortly.":{publish:"Post published.",quote:"Your quote is in the requester’s inbox.",order:"Order created. You can message the other student now.",checkout:"Review payment recorded. No money moved.",dispute:"Order paused.",release:"Release confirmed.",message:"Message saved.",attach:"File saved."}[I.action]||"Changes saved."),await je()}catch(he){g(he.message)}finally{L(!1)}}}let me=n.quotes.filter(I=>!I.mine&&I.opened).length,ea=[["market","Buy & sell",Zt],["portfolio","Portfolios",wa],["final-year","B.Tech projects",La],["mine","My posts",ft],["quotes","Quotes"+(me?" ("+me+")":""),so],["orders","Orders ("+n.orders.length+")",Zt],["escrow","Payment Protect",Yt]],ht=(I,V=!1)=>f.default.createElement("article",{className:"mk-card",key:I.id},f.default.createElement("div",{className:"mk-row"},f.default.createElement("small",null,V?I.mine?"Sent quote":"Received quote":Km[I.category]+" · "+(I.kind==="listing"?"For sale":"Brief")),!I.opened&&f.default.createElement("small",null,"Closed")),f.default.createElement("h3",null,I.title),f.default.createElement("p",null,I.details||I.terms),I.tags&&f.default.createElement("small",null,I.tags),f.default.createElement(xc,{url:I.sample},"View work sample"),f.default.createElement("div",{className:"mk-author"},I.author," · ",I.days," days"),f.default.createElement("div",{className:"mk-row"},f.default.createElement("b",null,I.kind==="brief"?"Budget ":"",ot(I.price)),I.opened?I.mine?f.default.createElement("button",{className:"mk-link",onClick:()=>be(V?"withdraw":"close",I)},V?"Withdraw":"Close post"):f.default.createElement("button",{className:"mk-btn",onClick:()=>be(I.kind==="brief"?"quote":"order",I)},V?"Accept quote":I.kind==="brief"?"Send quote":"Place order"):null),I.opened&&!I.mine&&I.kind!=="brief"&&!I.ready&&f.default.createElement("small",null,"Payout setup pending")),ta=["mine","quotes","orders"].includes(o),_l=n.orders.filter(I=>!["completed","cancelled"].includes(I.status)).length,Wl=Number(T||0)*100,lr=(I,V)=>{s(cs),pe(I),g(""),A(!1),p(null),M(""),ne(V||(I==="seller"?"market":"quotes"))};return f.default.createElement("div",{className:"mk"},r&&f.default.createElement(r.Controls,{role:B,info:n,tab:o,ready:C,busy:x,toAccount:lr,switchTab:ne,open:be}),a&&!r&&f.default.createElement("div",{className:"review-bar"},f.default.createElement("div",{className:"mk-row mk-wrap"},f.default.createElement("span",null,f.default.createElement("b",null,"Private owner review")," · Test accounts and simulated payments"),f.default.createElement("div",{className:"mk-actions"},["buyer","seller"].map(I=>f.default.createElement("button",{key:I,"aria-pressed":B===I,className:"mk-switch",onClick:()=>lr(I)},I==="buyer"?"Buyer":"Seller"))))),f.default.createElement("section",{className:"mk-hero studio-hero",hidden:!!r&&o!=="market"},f.default.createElement("div",{className:"mk-wrap studio-lead"},f.default.createElement("div",null,f.default.createElement("small",{className:"studio-label"},"Koluvu Student Studio"),f.default.createElement("h1",null,"Build a portfolio.",f.default.createElement("br",null),"Sell your student work."),f.default.createElement("p",{className:"studio-intro"},"Find a maker, share a B.Tech project brief or sell your own work. Agree on the price and delivery before you pay."),f.default.createElement("div",{className:"mk-actions studio-actions"},f.default.createElement("button",{className:"mk-btn",disabled:!C,onClick:()=>be("listing",{category:j||"portfolio"})},"Sell your work"),f.default.createElement("button",{className:"mk-btn alt",disabled:!C,onClick:()=>be("brief",{category:j||"portfolio"})},"Request a quote"),!a&&f.default.createElement("a",{href:$("students?demo=1")},"Original demo"))),f.default.createElement("img",{src:t("./images/market-studio.jpg"),alt:"Sunlit student studio"}))),f.default.createElement("div",{className:"mk-wrap mk-body"},f.default.createElement("nav",{ref:H,"aria-label":"Studio sections"},ea.map(([I,V,he])=>f.default.createElement("button",{className:o===I?"active":"",onClick:()=>ne(I),key:I},f.default.createElement(he,{size:17}),V))),f.default.createElement("div",{className:"mk-row mk-summary"},f.default.createElement("span",null,r?"Use sample data. All payments are simulated.":a?"Viewing as "+(B==="seller"?"seller":"buyer")+" · Switch roles above to review both sides.":C?W?_l+" active orders · "+me+" incoming quotes":"Browse publicly. Sign in to sell, quote or order.":"Loading Student Studio…"),f.default.createElement("div",{className:"mk-actions"},!W&&!a&&f.default.createElement("a",{className:"mk-link",href:Pt},"Sign in"),f.default.createElement("button",{className:"mk-link",onClick:je},f.default.createElement(uo,{size:15})," Refresh"))),v&&!u&&f.default.createElement("div",{className:"mk-error",role:"alert"},v),C&&n.mode==="off"&&!a&&f.default.createElement("p",{className:"mk-warn"},"Razorpay activation pending. You can arrange orders and exchange quotes. No payments are being collected."),C&&n.mode==="test"&&f.default.createElement("p",{className:"mk-warn"},"Razorpay test mode. Use test payment details only."),ta&&!W?f.default.createElement("div",{className:"mk-empty"},C?f.default.createElement("a",{href:Pt},"Sign in to see your workspace"):"Loading…"):o==="orders"?f.default.createElement(f.default.Fragment,null,f.default.createElement("h2",null,"Orders & deliveries"),!n.orders.length&&f.default.createElement("div",{className:"mk-empty"},"Place an order or accept a quote to start a private order thread."),n.orders.map(I=>f.default.createElement(Ym,{key:I.id,o:I,open:be,run:ee,busy:x,mode:n.mode}))):o==="mine"?f.default.createElement(f.default.Fragment,null,f.default.createElement("div",{className:"mk-row"},f.default.createElement("h2",null,"My posts"),f.default.createElement("button",{className:"mk-btn alt",onClick:()=>be("seller")},"Seller profile")),f.default.createElement("p",null,n.linked?"Payout account linked.":"Payout account pending. Open your seller profile for your reference."),!n.mine.length&&f.default.createElement("div",{className:"mk-empty"},"Your listings and requests will appear here."),f.default.createElement("div",{className:"mk-grid"},n.mine.map(I=>ht(I)))):o==="quotes"?f.default.createElement(f.default.Fragment,null,f.default.createElement("h2",null,"My quotes"),f.default.createElement("p",null,"Only the requester and the maker see a quote. Accepting one closes the brief."),!n.quotes.length&&f.default.createElement("div",{className:"mk-empty"},"No quotes yet. Request a quote or respond to another student’s brief."),f.default.createElement("div",{className:"mk-grid"},n.quotes.map(I=>ht(I,!0)))):o==="escrow"?f.default.createElement(f.default.Fragment,null,f.default.createElement("h2",null,"Payment Protect"),f.default.createElement("div",{className:"mk-order"},f.default.createElement("h3",null,"One price, three milestones"),f.default.createElement("p",null,a?"This review uses simulated payments. ":"","The buyer pays 30% to start, 40% after reviewing the preview and 30% after checking delivery. The seller’s transfers are held through Razorpay Route until the buyer approves release."),f.default.createElement("label",null,"Order price in ₹ ",f.default.createElement("input",{type:"number",min:"199",max:"100000",value:T,onChange:I=>O(Math.max(0,Math.min(1e5,Math.round(Number(I.target.value)))))})),f.default.createElement(jl,{value:T}),f.default.createElement("div",{className:"mk-parts"},gc.map((I,V)=>f.default.createElement("div",{key:I},f.default.createElement("small",null,[30,40,30][V],"% · ",I),f.default.createElement("b",null,ot(Wl*[.3,.4,.3][V]))))),f.default.createElement("p",null,"The 8% Studio commission is deducted from the seller’s price. The buyer pays the agreed total. A dispute pauses new payment steps and release in Studio. It does not reverse a payment or guarantee reimbursement."),f.default.createElement("button",{type:"button",className:"mk-btn",onClick:()=>ne("orders")},"View my orders"))):f.default.createElement(f.default.Fragment,null,f.default.createElement("div",{className:"mk-row"},f.default.createElement("h2",null,j==="portfolio"?"Portfolio Studio":j==="project"?"B.Tech projects":"Student marketplace"),f.default.createElement("div",{className:"mk-actions"},f.default.createElement("button",{className:"mk-link",onClick:()=>be("listing",{category:j||"portfolio"})},f.default.createElement(ct,{size:16})," New listing"),f.default.createElement("button",{className:"mk-link",onClick:()=>be("brief",{category:j||"portfolio"})},f.default.createElement(ct,{size:16})," New brief"))),f.default.createElement("div",{className:"mk-filter"},f.default.createElement("input",{"aria-label":"Search marketplace",value:E,onChange:I=>{m(I.target.value),h(0)},placeholder:"Search topics, skills or makers"}),f.default.createElement("select",{"aria-label":"Filter marketplace",value:w,onChange:I=>{N(I.target.value),h(0)}},f.default.createElement("option",{value:""},"Listings and briefs"),f.default.createElement("option",{value:"listing"},"For sale"),f.default.createElement("option",{value:"brief"},"Looking for quotes"))),f.default.createElement("div",{className:"mk-grid"},n.posts.map(I=>ht(I))),C&&!n.posts.length&&f.default.createElement("div",{className:"mk-empty"},f.default.createElement("h3",null,E||w?"No matching posts":"No open posts yet"),f.default.createElement("p",null,"Offer your work or share what you need so other students can quote."),f.default.createElement("button",{type:"button",className:"mk-btn",onClick:()=>be("listing",{category:j||"portfolio"})},"Create a listing")),f.default.createElement("div",{className:"mk-actions"},c>0&&f.default.createElement("button",{className:"mk-link",onClick:()=>h(c-24)},"Previous"),n.more&&f.default.createElement("button",{className:"mk-link",onClick:()=>h(c+24)},"Next page")),j==="project"&&f.default.createElement(f.default.Fragment,null,f.default.createElement("h2",null,"Final-year project ideas"),f.default.createElement("p",null,"Use an idea as a starting point for mentorship. Your team is responsible for original work."),f.default.createElement("div",{className:"mk-grid"},ho.map(I=>f.default.createElement("article",{className:"mk-card",key:I.id},f.default.createElement("small",null,I.domain," · ",I.durationWeeks),f.default.createElement("h3",null,I.title),f.default.createElement("p",null,I.novelty),f.default.createElement("button",{className:"mk-btn alt",onClick:()=>be("brief",{title:I.title,category:"project",details:I.novelty,tags:I.stack.join(", ")})},"Request a quote for this idea"))))))),u&&f.default.createElement(Jm,{form:u,data:n,busy:x,save:ee,close:()=>{x||(p(null),g(""))},error:v}),f.default.createElement("div",{className:"notice",role:"status"},S))}var Zm=!1,rr={marketListings:sc,marketOrders:[],portfolioBriefs:dc,teamRequests:fc,escrowOrders:cc},or=new URL("../../",import.meta.url),wc=e=>{if(/^data:image\/(jpeg|png|webp|gif);base64,/i.test(e))return e;if(/^\.\/images\/[\w-]+\.jpg$/.test(e))return new URL(e,import.meta.url).href},eh=new Promise((e,t)=>{let a=indexedDB.open("koluvu-review:"+or.pathname,1);a.onupgradeneeded=()=>a.result.createObjectStore("studio"),a.onsuccess=()=>e(a.result),a.onerror=t});async function Lc(e){let t=await eh;return new Promise((a,r)=>{let o=t.transaction("studio",e?"readwrite":"readonly"),l=o.objectStore("studio"),n=e?l.put(e,"work"):l.get("work");o.oncomplete=()=>a(n.result),o.onabort=o.onerror=r})}function yc(){try{let e={};for(let t of[2,3]){let a=JSON.parse(localStorage.getItem("koluvu_review_web_state_v"+t)||"{}");for(let r of Object.keys(rr))Array.isArray(a?.[r])&&(e[r]=a[r].filter(o=>o?.id))}return e}catch{return{}}}function th({saved:e,storageError:t}){let[a,r]=(0,X.useState)(e||rr),[o,l]=(0,X.useState)(""),[n,s]=(0,X.useState)(t),[u,p]=(0,X.useState)(0),[v]=(0,X.useState)(()=>Object.keys(yc()).length>0),g=(0,X.useRef)();function x(A){l(A),clearTimeout(g.current),g.current=setTimeout(()=>l(""),3700)}let L={candidate:{},verifiedMakers:uc,finalYearTracks:ho,showToast:x,...a};for(let A of Object.keys(rr))L["set"+A[0].toUpperCase()+A.slice(1)]=E=>r(m=>({...m,[A]:typeof E=="function"?E(m[A]):E}));(0,X.useEffect)(()=>{a===e||!e&&a===rr&&!u||Lc(a).then(()=>s(!1)).catch(()=>s(!0))},[a,u]);function C(){let A=yc(),E={};for(let[m,c]of Object.entries(a)){let h=new Set(c.map(N=>N.id)),w=(A[m]||[]).filter(N=>!h.has(N.id));E[m]=[...w,...c.map(N=>{let S=rr[m].find(M=>M.id===N.id);return!S||JSON.stringify(S)!==JSON.stringify(N)?N:A[m]?.find(M=>M.id===N.id)||N})]}r(E),x("Copied available Classic Studio records. The originals are unchanged.")}return X.default.createElement(X.default.Fragment,null,n&&X.default.createElement("div",{role:"alert",className:"bg-crimson-tint text-crimson px-5 py-3 text-sm"},"Browser storage is unavailable. Changes may be lost on reload."),X.default.createElement(lc,{key:u,workspace:L,Catalog:ic,image:wc,controls:or.pathname==="/koluvu-review/"&&X.default.createElement("a",{className:"studio-guide",href:new URL("assets/Student-Studio-Review.html",or).href},"Try the guided buyer and seller demo ",X.default.createElement("span",{"aria-hidden":"true"},"↗"))}),X.default.createElement("div",{className:"bg-canvas border-t border-line"},X.default.createElement("div",{className:"studio-content py-6 flex flex-wrap gap-4 items-center justify-between text-sm text-ink-secondary"},X.default.createElement("p",null,"Studio drafts and images stay in this browser and are visible to anyone using it."),X.default.createElement("div",{className:"flex gap-5 flex-wrap"},v&&X.default.createElement("button",{type:"button",className:"underline",onClick:C},"Copy my Classic Studio work"),X.default.createElement("button",{className:"underline",type:"button",onClick:()=>{confirm("Clear the Studio work saved in this browser? This leaves your Classic site and account unchanged.")&&(r(rr),p(A=>A+1),x("Restored the sample Studio."))}},"Reset Studio demo")))),X.default.createElement("div",{role:"status","aria-live":"polite",className:"notice"},o))}async function ah(){let e=document.querySelector("#main"),t=document.createElement("div");t.id="student-studio";let a=t.attachShadow({mode:"open"}),r=document.createElement("style");r.textContent=pc;let o=document.createElement("div");if(a.append(r,o),Zm&&or.pathname==="/koluvu-review/"&&!or.pathname.endsWith("/device/")&&!new URLSearchParams(location.search).has("demo")&&!e.querySelector("#list .form-success,#list [aria-invalid=true]")&&location.hash!=="#list"){e.replaceChildren(t),document.title="Student Studio · Koluvu",(0,ms.createRoot)(o).render(X.default.createElement(vc,{scope:or,image:wc}));return}let l,n=!1;try{l=await Lc()}catch{n=!0}let s=e.querySelectorAll(".page-hero,#escrow"),u=e.querySelector("#list"),p=(v,g)=>{let x=e.querySelector(v);x&&(x.textContent=g)};if(p("#list .sec-title","Submit a listing for review"),p("#list .sec-lede","Send the details to this installation. To see a listing instantly on this device, use Sell your work in Buy & Sell."),p("#list .form-success p","Your listing was saved. No email was sent."),p("#how .sec-title","How listings work"),p("#how li:nth-child(2) h3","Compare the scope"),p("#how li:nth-child(2) p","Review the price, delivery time and included files. A demo booking stays on this browser."),p("#how li:nth-child(3) h3","Try Payment Protect"),p("#how li:nth-child(3) p","Test a deposit, a staging review and a final handover. The demo shows an example fee of 5%."),!!u){e.prepend(t),(0,ms.createRoot)(o).render(X.default.createElement(th,{saved:l,storageError:n}));for(let v of s)v.remove();document.title="Student Studio · Koluvu",(u.querySelector(".form-success,[aria-invalid=true]")||["#list","#how"].includes(location.hash))&&requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelector(location.hash==="#how"?"#how":"#list").scrollIntoView()))}}ah();
/*! Bundled license information:

react/cjs/react.production.min.js:
  (**
   * @license React
   * react.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

scheduler/cjs/scheduler.production.min.js:
  (**
   * @license React
   * scheduler.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.min.js:
  (**
   * @license React
   * react-dom.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/shared/src/utils.js:
lucide-react/dist/esm/defaultAttributes.js:
lucide-react/dist/esm/Icon.js:
lucide-react/dist/esm/createLucideIcon.js:
lucide-react/dist/esm/icons/arrow-right.js:
lucide-react/dist/esm/icons/award.js:
lucide-react/dist/esm/icons/check.js:
lucide-react/dist/esm/icons/circle-check.js:
lucide-react/dist/esm/icons/clock.js:
lucide-react/dist/esm/icons/code-xml.js:
lucide-react/dist/esm/icons/external-link.js:
lucide-react/dist/esm/icons/eye.js:
lucide-react/dist/esm/icons/file-user.js:
lucide-react/dist/esm/icons/github.js:
lucide-react/dist/esm/icons/graduation-cap.js:
lucide-react/dist/esm/icons/image.js:
lucide-react/dist/esm/icons/indian-rupee.js:
lucide-react/dist/esm/icons/layers.js:
lucide-react/dist/esm/icons/lock.js:
lucide-react/dist/esm/icons/messages-square.js:
lucide-react/dist/esm/icons/plus.js:
lucide-react/dist/esm/icons/refresh-cw.js:
lucide-react/dist/esm/icons/search.js:
lucide-react/dist/esm/icons/shield-check.js:
lucide-react/dist/esm/icons/shopping-bag.js:
lucide-react/dist/esm/icons/star.js:
lucide-react/dist/esm/icons/trash-2.js:
lucide-react/dist/esm/icons/upload.js:
lucide-react/dist/esm/icons/x.js:
lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.469.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
