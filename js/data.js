/**
 * Kampüs Verisi Yükleyici
 * Kurum ayarları, soru havuzu ve haftalık görevler data/ klasöründen okunur.
 * Faz 1'de bu modülün yerini AI-LA'ya bağlanan adaptör alacak; oyunun geri kalanı
 * yalnızca buradan dönen nesneyi tanır.
 */

async function fetchJSON(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path} okunamadı (HTTP ${res.status})`);
  try {
    return await res.json();
  } catch (err) {
    throw new Error(`${path} geçerli bir JSON değil: ${err.message}`);
  }
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    // Logo yüklenemezse oyun durmasın; çizimler logosuz devam eder
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Onaylanmamış soru tahtaya çıkmaz ("kurallı kullanım")
function filterApproved(questionBank) {
  const skipped = [];
  for (const [key, lesson] of Object.entries(questionBank.dersler)) {
    lesson.key = key;
    lesson.sorular = lesson.sorular.filter(q => {
      const ok = q.onay?.durum === 'onaylandi'
        && Array.isArray(q.opts) && q.opts.length >= 2
        && Number.isInteger(q.ans) && q.ans >= 0 && q.ans < q.opts.length;
      if (!ok) skipped.push(q.id || '(id yok)');
      return ok;
    });
  }
  if (skipped.length) {
    console.warn(`[AI-LA Kampüs] Onaysız veya hatalı ${skipped.length} soru atlandı:`, skipped);
  }
  return questionBank;
}

// Canvas çizimleri web fontları hazır olmadan başlarsa sistem fontuna düşer
async function waitForFonts(timeoutMs = 2500) {
  if (!document.fonts?.load) return;
  const loads = Promise.all([
    document.fonts.load('600 40px Poppins'),
    document.fonts.load('700 40px Poppins'),
    document.fonts.load('500 20px Inter')
  ]);
  await Promise.race([loads, new Promise(r => setTimeout(r, timeoutMs))]).catch(() => {});
}

export async function loadCampusData() {
  const [kurum, sorular, gorevler] = await Promise.all([
    fetchJSON('./data/kurum.json'),
    fetchJSON('./data/sorular.json'),
    fetchJSON('./data/gorevler.json')
  ]);

  const [mark, logo] = await Promise.all([
    loadImage(kurum.okul.logo || 'assets/aila/aila_mark.png'),
    loadImage('assets/aila/aila_logo.png'),
    waitForFonts()
  ]);

  return {
    kurum,
    lessons: filterApproved(sorular).dersler,
    tasks: gorevler,
    images: { mark, logo }
  };
}
