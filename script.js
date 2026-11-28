const gallery  = document.getElementById("gallery");
const overlay  = document.getElementById("overlay");
const lockBtn  = document.getElementById("lockBtn");
const closeBtn = document.getElementById("closeBtn");
const form     = document.getElementById("payForm");
const payBtn   = document.getElementById("payBtn");
const errorEl  = document.getElementById("error");

// ---- open / close popup ----
function openModal()  { overlay.hidden = false; document.getElementById("name").focus(); }
function closeModal() { overlay.hidden = true; errorEl.textContent = ""; }

lockBtn.addEventListener("click", openModal);
closeBtn.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

// ---- input formatting ----
document.getElementById("card").addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
});
document.getElementById("exp").addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "").slice(0, 4);
  if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
  e.target.value = v;
});
document.getElementById("cvc").addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "");
});

// ---- payment ----
// DEMO ONLY: this fake function always succeeds after 1.2s.
// For real payments, replace it with a call to your backend / Stripe Checkout,
// and only return the image URLs from the server after payment is confirmed.
function processPayment() {
  return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 1200));
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const name = document.getElementById("name").value.trim();
  const card = document.getElementById("card").value.replace(/\s/g, "");
  const exp  = document.getElementById("exp").value;
  const cvc  = document.getElementById("cvc").value;

  if (!name)                          return (errorEl.textContent = "Enter the name on your card.");
  if (card.length !== 16)             return (errorEl.textContent = "Card number needs 16 digits.");
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) return (errorEl.textContent = "Expiry should look like MM/YY.");
  if (cvc.length < 3)                 return (errorEl.textContent = "CVC needs 3 or 4 digits.");

  payBtn.disabled = true;
  payBtn.textContent = "Paying…";

  try {
    const result = await processPayment();
    if (!result.success) throw new Error("declined");
    unlockImages();
    closeModal();
  } catch {
    errorEl.textContent = "Payment didn't go through. Check your details and try again.";
  } finally {
    payBtn.disabled = false;
    payBtn.textContent = "Pay $5.00";
  }
});

// ---- unlock: full-res images only load after successful payment ----
function unlockImages() {
  gallery.querySelectorAll("img[data-full]").forEach((img) => {
    const full = new Image();
    full.onload = () => { img.src = full.src; };   // swap once it's ready, no flash
    full.src = img.dataset.full;
    img.removeAttribute("data-full");
  });
  gallery.classList.remove("locked");
  gallery.classList.add("unlocked");              // removes the blur
}