const form = document.getElementById("formBooking");
const MEKANIK = ["Andi Pratama (Senior Mechanic)", "Rizky Saputra (Motorcycle Technician)", "Dimas Firmansyah (General Mechanic)"];
const JAM = ["08.00", "09.00", "10.00", "11.00", "13.00", "14.00", "15.00", "16.00"];

// tanggal hari ini menurut zona waktu perangkat (format YYYY-MM-DD)
const sekarang = new Date();
const hariIni = new Date(sekarang - sekarang.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// LOOPING: isi pilihan form
const dipilihAwal = new URLSearchParams(location.search).get("layanan");
LAYANAN.forEach(l => {
  const cek = l.nama === dipilihAwal ? "checked" : "";
  document.getElementById("pilihan").innerHTML +=
    `<label><input type="checkbox" name="layanan" value="${l.nama}" ${cek}>${l.nama} (${rupiah(l.harga)})</label>`;
});
MEKANIK.forEach(m => form.elements.mekanik.add(new Option(m, m)));
JAM.forEach(j => form.elements.jam.add(new Option(j + " WIB", j)));
form.elements.tanggal.min = hariIni;

const layananDipilih = () => LAYANAN.filter(l => form.querySelector(`input[value="${l.nama}"]`).checked);
const hitungTotal = () => layananDipilih().reduce((jumlah, l) => jumlah + l.harga, 0);

// DOM: ringkasan dan estimasi otomatis
function tampilRingkasan() {
  const daftar = layananDipilih().map(l => `<li>${l.nama}<span>${rupiah(l.harga)}</span></li>`).join("");
  document.getElementById("ringkasan").innerHTML = `
    <ul class="daftar">${daftar || "<li>Belum ada layanan dipilih</li>"}</ul>
    <p>${aman(form.elements.mekanik.value)}<br>${form.elements.tanggal.value || "Tanggal belum dipilih"}, ${form.elements.jam.value} WIB</p>
    <p>Estimasi biaya<strong>${rupiah(hitungTotal())}</strong></p>`;
}

// SELECTION: validasi form, mengembalikan pesan error
function validasi(b) {
  if (b.nama.length < 3) return "Nama minimal 3 huruf.";
  if (!/^08\d{8,11}$/.test(b.wa)) return "Nomor WhatsApp diawali 08, total 10–13 angka.";
  if (!b.merek || !b.tipe) return "Lengkapi merek dan tipe motor.";
  if (!/^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/.test(b.plat)) return "Format nomor polisi salah, contoh: A 1234 BC.";
  if (b.layanan.length === 0) return "Pilih minimal satu layanan.";
  if (!b.tanggal || b.tanggal < hariIni) return "Pilih tanggal hari ini atau sesudahnya.";
  if (new Date(b.tanggal).getDay() === 0) return "Hari Minggu bengkel tutup.";
  if (b.tanggal === hariIni && Number(b.jam.slice(0, 2)) <= new Date().getHours()) return "Jam itu sudah lewat.";
  const bentrok = ambilData().some(x => x.status !== "Dibatalkan" &&
    x.tanggal === b.tanggal && x.jam === b.jam && x.mekanik === b.mekanik);
  if (bentrok) return "Mekanik sudah terisi di jadwal itu. Pilih jam atau mekanik lain.";
  return "";
}

// EVENTLISTENER
form.addEventListener("input", tampilRingkasan);
form.addEventListener("change", tampilRingkasan);
form.addEventListener("submit", event => {
  event.preventDefault();
  const isi = nama => form.elements[nama].value.trim();
  const booking = {
    kode: "MC-" + Date.now().toString(36).toUpperCase(),
    nama: isi("nama"), wa: isi("wa"), merek: isi("merek"), tipe: isi("tipe"),
    plat: isi("plat").toUpperCase(), mekanik: isi("mekanik"),
    tanggal: isi("tanggal"), jam: isi("jam"), keluhan: isi("keluhan"),
    layanan: layananDipilih().map(l => l.nama),
    total: hitungTotal(),
    status: "Menunggu Konfirmasi"
  };
  const error = validasi(booking);
  document.getElementById("pesan").textContent = error;
  if (error) return;
  simpanData([booking, ...ambilData()]);
  form.reset();
  tampilRingkasan();
  document.getElementById("pesan").innerHTML =
    `Booking berhasil. Simpan kode <b>${booking.kode}</b>. <a href="riwayat.html">Lihat riwayat</a>`;
  notif("Booking tersimpan: " + booking.kode);
});
tampilRingkasan();
