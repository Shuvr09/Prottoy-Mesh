export async function POST(request) {
  // ✅ Must use absolute URL here
  return Response.redirect("http://localhost:3000/checkout/cancel", 302);
}
