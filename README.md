# OpenRouter Proxy untuk JanitorAI

Proxy server sederhana yang meneruskan request dari JanitorAI ke OpenRouter.

---

## Cara Deploy

### Railway
1. Upload folder ini ke GitHub (repo baru)
2. Buka railway.app → New Project → Deploy from GitHub
3. Set Environment Variables:
   - `API_KEY`   → API Key dari openrouter.ai
   - `PROXY_KEY` → Password bebas buatan kamu (contoh: mysecretkey123)
4. Salin URL yang diberikan Railway (contoh: https://proxy-xxx.railway.app)

### Render
1. Upload folder ini ke GitHub
2. Buka render.com → New Web Service → pilih repo
3. Build Command : `npm install`
4. Start Command : `npm start`
5. Set Environment Variables sama seperti di atas
6. Salin URL Render

---

## Setting di JanitorAI

1. Buka JanitorAI → Settings → AI Settings
2. Pilih **OpenAI** sebagai provider
3. Isi:
   - **API Endpoint**  : `https://url-proxy-kamu.railway.app/v1`
   - **API Key**       : isi dengan `PROXY_KEY` yang kamu buat
   - **Model**         : pilih salah satu contoh di bawah

---

## Contoh Model OpenRouter yang Bisa Dipakai

| Model ID                                  | Keterangan                  |
|-------------------------------------------|-----------------------------|
| `deepseek/deepseek-chat`                  | DeepSeek V3, murah & pintar |
| `deepseek/deepseek-r1`                    | DeepSeek R1, reasoning      |
| `google/gemini-2.0-flash-001`             | Gemini 2.0 Flash, cepat     |
| `meta-llama/llama-3.3-70b-instruct`       | LLaMA 3.3 70B               |
| `qwen/qwen-2.5-72b-instruct`              | Qwen 2.5 72B                |
| `mistralai/mistral-large`                 | Mistral Large               |

Lihat semua model gratis di: https://openrouter.ai/models?q=free

---

## Tips

- Model dengan `:free` di akhir ID (misal `deepseek/deepseek-r1:free`) adalah **gratis** di OpenRouter
- Proxy ini mendukung **streaming** secara otomatis
- Ganti model kapan saja hanya dengan mengubah kolom model di JanitorAI
