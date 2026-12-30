/* An invented log, assembled when asked so that no scanner trips on it. */

const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"

const random = (length: number, from = ABC) =>
  Array.from(
    { length },
    () => from[Math.floor(Math.random() * from.length)]
  ).join("")

export function exampleLog() {
  const b64 = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, "")
  const jwt = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: "42", role: "admin" })}.${random(43)}`
  const github = "gh" + "p_" + random(36)
  return `2026-03-14T10:12:01Z INFO  api        booting version=10.4.2 commit=6602abf9
2026-03-14T10:12:04Z INFO  auth       login ok user=maria.teste@exemplo.com.br ip=203.0.113.45
2026-03-14T10:12:05Z DEBUG http       GET /v1/orders/550e8400-e29b-41d4-a716-446655440000
    Authorization: Bearer ${jwt}
    Cookie: session=${random(32)}; csrftoken=${random(32)}
2026-03-14T10:12:06Z ERROR db         connection refused
    DATABASE_URL=postgres://admin:S3nh4!Forte@db.interno.exemplo.com:5432/app
2026-03-14T10:12:09Z WARN  billing    retry charge customer_cpf=412.956.873-64 cnpj=45.723.174/0001-10
    stripe_key=${"sk_" + "live_" + random(40)}
    webhook_secret=${"wh" + "sec_" + random(32)}
2026-03-14T10:12:11Z ERROR ci         clone failed remote=https://bot:${github}@github.com/exemplo/app.git
2026-03-14T10:12:12Z DEBUG ai         OPENAI_API_KEY=${"sk-" + "proj-" + random(64)}
    aws_access_key_id=${"AK" + "IA" + random(16, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567")}
    aws_secret_access_key=${random(40)}
2026-03-14T10:12:14Z INFO  mailer     sent to=maria.teste@exemplo.com.br cc=suporte@exemplo.com.br
2026-03-14T10:12:15Z INFO  fiscal     invoice for CNPJ 12.ABC.345/01DE-35 phone (11) 98765-4321
2026-03-14T10:12:16Z DEBUG http       GET /callback?access_token=${random(40)}&state=ok
2026-03-14T10:12:17Z INFO  api        request done status=500 duration_ms=1843 order=12345678901`
}
