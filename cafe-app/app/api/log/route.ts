export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message : "";
    if (message) {
      console.log(message);
    } else {
      console.log("log-api: empty message");
    }
  } catch (error) {
    console.log("log-api error", error);
  }

  return Response.json({ ok: true });
}
