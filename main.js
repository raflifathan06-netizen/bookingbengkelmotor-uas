// OBJECT: data utama, dipakai semua halaman
const LAYANAN = [
  { nama: "Servis Ringan", harga: 75000 }, { nama: "Servis Lengkap", harga: 150000 },
  { nama: "Ganti Oli", harga: 55000 }, { nama: "Tune Up", harga: 100000 },
  { nama: "Servis CVT", harga: 85000 }, { nama: "Pemeriksaan Rem", harga: 40000 }
];
const KUNCI = "motocare_booking";

// FUNCTION bantuan
const rupiah = angka => "Rp" + angka.toLocaleString("id-ID");
// cegah teks dari pengguna dibaca sebagai HTML
const aman = teks => $("<div>").text(teks).html();
function ambilData() {
  try { return JSON.parse(localStorage.getItem(KUNCI)) || []; }
  catch (e) { return []; }
}
const simpanData = data => localStorage.setItem(KUNCI, JSON.stringify(data));
// jQuery: notifikasi interaktif
function notif(teks) {
  $("#toast").text(teks).stop(true, true).fadeIn(200).delay(2500).fadeOut(400);
}

// Katalog layanan + filter (jQuery)
function tampilKatalog(kata = "") {
  const hasil = LAYANAN.filter(l => l.nama.toLowerCase().includes(kata.toLowerCase()));
  $("#katalog").empty();
  for (const l of hasil) {
    $("#katalog").append(`<li><b>${l.nama}</b><span>${rupiah(l.harga)}</span>
      <a href="booking.html?layanan=${encodeURIComponent(l.nama)}">Pilih</a></li>`);
  }
  if (hasil.length === 0) $("#katalog").append("<li>Layanan tidak ditemukan.</li>");
}
if ($("#katalog").length) {
  tampilKatalog();
  $("#cari").on("input", function () { tampilKatalog(this.value); });
}
if (window.lucide) lucide.createIcons();
