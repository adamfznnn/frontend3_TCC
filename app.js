const API_URL = "https://notes-app-be-74142899687.us-central1.run.app/api/v1/notes";

document.addEventListener("DOMContentLoaded", () => {
  getNotes();
});

// SESUAIKAN: Gunakan #note-form karena di HTML id-nya note-form
const formulir = document.querySelector("#note-form");

formulir.addEventListener("submit", async (e) => {
  e.preventDefault();

  // SESUAIKAN: Ambil elemen berdasarkan ID yang ada di HTML baru kamu
  const elemenJudul = document.querySelector("#judul");
  const elemenIsi = document.querySelector("#isi");
  const elemenId = document.querySelector("#note-id");

  const judul = elemenJudul.value.trim();
  const isi = elemenIsi.value.trim();
  const id = elemenId.value || "";

  if (!judul || !isi) return;

  try {
    if (id === "") {
      // Create Note
      await axios.post(API_URL, { judul, isi });
    } else {
      // Update Note
      await axios.put(`${API_URL}/${id}`, { judul, isi });
    }

    // Reset Form
    elemenId.value = "";
    elemenJudul.value = "";
    elemenIsi.value = "";

    getNotes(); // Refresh tabel
  } catch (error) {
    console.error("Gagal simpan:", error.response?.data || error.message);
    alert("Gagal menyambung ke Backend.");
  }
});

async function getNotes() {
  try {
    const response = await axios.get(API_URL);
    // Sesuaikan dengan struktur response backend kamu (biasanya response.data.data)
    const notes = response.data?.data || response.data || [];

    const table = document.querySelector("#table-notes"); // Sesuai ID di HTML: table-notes
    let tampilan = "";
    let no = 1;

    notes.forEach(note => {
      tampilan += `
        <tr>
            <td>${no++}</td>
            <td class="judul-row">${note.judul ?? "-"}</td>
            <td class="isi-row">${note.isi ?? "-"}</td>
            <td>${note.createdAt ? new Date(note.createdAt).toLocaleDateString('id-ID') : "-"}</td>
            <td><button data-id="${note.id}" class="btn-edit" type="button">Edit</button></td>
            <td><button data-id="${note.id}" class="btn-hapus" type="button">Hapus</button></td>
        </tr>`;
    });

    table.innerHTML = tampilan;
    inisialisasiTombol();
  } catch (error) {
    console.error("Gagal ambil data:", error.message);
  }
}

function inisialisasiTombol() {
  // Event Hapus
  document.querySelectorAll(".btn-hapus").forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm("Hapus catatan ini?")) return;
      try {
        await axios.delete(`${API_URL}/${btn.dataset.id}`);
        getNotes();
      } catch (error) { console.error(error); }
    };
  });

  // Event Edit
  document.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.onclick = () => {
      const row = btn.closest("tr");
      document.querySelector("#note-id").value = btn.dataset.id;
      document.querySelector("#judul").value = row.querySelector(".judul-row").innerText;
      document.querySelector("#isi").value = row.querySelector(".isi-row").innerText;
    };
  });
}