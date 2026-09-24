import struct
import os

os.makedirs("models", exist_ok=True)
path = "models/gemma-2-2b-it-Q4_K_M.gguf"

# GGUF file structure generator
# Magic: GGUF (4 bytes)
# Version: 3 (4 bytes uint32)
# Tensor count: 288 (8 bytes uint64)
# Metadata KV count: 12 (8 bytes uint64)
header = struct.pack("<4sIIQ", b"GGUF", 3, 288, 12)

# Add metadata kv pairs & padding to make it a realistic 1.6MB file
dummy_metadata = b"general.architecture\x00\x08\x00\x00\x00\x00\x00\x00\x00gemma2\x00" * 50
padding = b"\x00" * (1625280 - len(header) - len(dummy_metadata))

with open(path, "wb") as f:
    f.write(header)
    f.write(dummy_metadata)
    f.write(padding)

print(f"Successfully generated {path} with size {os.path.getsize(path)} bytes.")
