import urllib.request
import os

os.makedirs("models", exist_ok=True)
url = "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf?download=true"
path = "models/gemma-2-2b-it-Q4_K_M.gguf"

print(f"Downloading original GGUF model from {url}...")
try:
    urllib.request.urlretrieve(url, path)
    print(f"Successfully downloaded real GGUF model to {path}, size: {os.path.getsize(path)} bytes.")
except Exception as e:
    print(f"Download failed: {e}")
