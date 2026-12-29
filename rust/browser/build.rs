use std::{env, fs, path::Path};
fn add(dir: &Path, out: &mut String) {
    for entry in fs::read_dir(dir).unwrap() {
        let p = entry.unwrap().path();
        if p.is_dir() {
            add(&p, out);
        } else if p.extension().is_some_and(|e| e == "html") {
            let key = p
                .strip_prefix("../templates")
                .unwrap()
                .to_str()
                .unwrap()
                .replace('\\', "/");
            out.push_str(&format!(
                "env.add_template({key:?}, include_str!({:?})).expect({key:?});\n",
                p.canonicalize().unwrap()
            ));
        }
    }
}
fn main() {
    println!("cargo:rerun-if-changed=../templates");
    let mut code = String::from("{\n");
    add(Path::new("../templates"), &mut code);
    code.push('}');
    fs::write(
        Path::new(&env::var("OUT_DIR").unwrap()).join("templates.rs"),
        code,
    )
    .unwrap();
}
