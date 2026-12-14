const STATUS = ["Menunggu Konfirmasi", "Menunggu Pengerjaan", "Sedang Dikerjakan", "Selesai"];
const WARNA = { "Menunggu Konfirmasi": "kuning", "Menunggu Pengerjaan": "biru",
  "Sedang Dikerjakan": "oranye", "Selesai": "hijau", "Dibatalkan": "merah" };

Object.keys(WARNA).forEach(s => $("#saring").append(new Option(s, s)));

// Tampilkan daftar sesuai pencarian dan saringan
function tampilRiwayat() {
  const kata = $("#cari").val().toLowerCase();
  const status = $("#saring").val();
  const data = ambilData();
  const hasil = data.filter(b => `${b.kode} ${b.nama} ${b.plat}`.toLowerCase().includes(kata)
    && (!status || b.status === status));

  const selesai = data.filter(b => b.status === "Selesai");
  const pendapatan = selesai.reduce((j, b) => j + b.total, 0);
  $("#statistik").text(`${data.length} booking, ${selesai.length} selesai, pendapatan ${rupiah(pendapatan)}`);

  $("#daftar").empty();
  if (hasil.length === 0) {
    $("#daftar").html('<p>Belum ada pesanan yang cocok. <a href="booking.html">Buat booking</a></p>');
  }
  hasil.forEach(b => {
    const bisaLanjut = STATUS.includes(b.status) && b.status !== "Selesai";
    const bisaBatal = b.status === STATUS[0] || b.status === STATUS[1];
    $("#daftar").append(`<article data-kode="${b.kode}">
      <div class="baris"><b>${b.kode}</b><span class="badge ${WARNA[b.status]}">${b.status}</span></div>
      <h2>${aman(b.merek)} ${aman(b.tipe)}, ${aman(b.plat)}</h2>
      <p>${aman(b.nama)}. ${b.tanggal}, ${b.jam} WIB. <b>${rupiah(b.total)}</b></p>
      <details><summary>Detail pesanan</summary><p>WhatsApp: ${aman(b.wa)}<br>Layanan: ${b.layanan.join(", ")}<br>
      Mekanik: ${aman(b.mekanik)}<br>Keluhan: ${aman(b.keluhan || "-")}</p></details>
      ${bisaLanjut ? '<button class="btn lanjut">Majukan status (admin)</button>' : ""}
      ${bisaBatal ? '<button class="btn batal">Batalkan</button>' : ""}</article>`);
  });
}

// Ubah satu pesanan lalu simpan
function ubahStatus(kode, statusBaru) {
  const data = ambilData();
  data.find(b => b.kode === kode).status = statusBaru;
  simpanData(data);
  tampilRiwayat();
  notif(`${kode}: ${statusBaru}`);
}

$("#cari").on("input", tampilRiwayat);
$("#saring").on("change", tampilRiwayat);
$("#daftar").on("click", "button", function () {
  const kode = $(this).closest("article").attr("data-kode");
  const pesanan = ambilData().find(b => b.kode === kode);
  if ($(this).hasClass("lanjut")) {
    ubahStatus(kode, STATUS[STATUS.indexOf(pesanan.status) + 1]);
  } else if (confirm(`Batalkan pesanan ${kode}?`)) {
    ubahStatus(kode, "Dibatalkan");
  }
});
tampilRiwayat();
