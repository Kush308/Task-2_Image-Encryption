// DOM elements
const imageInput = document.getElementById('imageInput');
const originalImage = document.getElementById('originalImage');
const processedImage = document.getElementById('processedImage');
const encryptionKey = document.getElementById('encryptionKey');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const downloadBtn = document.getElementById('downloadBtn');
const statusMessage = document.getElementById('statusMessage');
const canvas = document.getElementById('imageCanvas');
const ctx = canvas.getContext('2d');

let currentImageData = null;

// Event listeners
imageInput.addEventListener('change', handleImageUpload);
encryptBtn.addEventListener('click', () => processImage(true));
decryptBtn.addEventListener('click', () => processImage(false));
downloadBtn.addEventListener('click', downloadImage);

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        originalImage.src = event.target.result;
        processedImage.src = '';
        currentImageData = null;
        downloadBtn.disabled = true;
        statusMessage.textContent = "Image loaded. Click Encrypt or Decrypt.";
    };
    reader.readAsDataURL(file);
}

function processImage(isEncrypt) {
    if (!originalImage.src) {
        statusMessage.textContent = "Please select an image first.";
        return;
    }
    
    const key = parseInt(encryptionKey.value);
    if (isNaN(key) || key < 0 || key > 255) {
        statusMessage.textContent = "Please enter a valid key (0-255).";
        return;
    }
    
    // Set canvas dimensions to match image
    canvas.width = originalImage.naturalWidth;
    canvas.height = originalImage.naturalHeight;
    
    // Draw image on canvas
    ctx.drawImage(originalImage, 0, 0);
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Process each pixel
    for (let i = 0; i < data.length; i += 4) {
        // For RGBA pixels (4 values per pixel)
        if (isEncrypt) {
            // Encryption operations
            // 1. XOR with key
            data[i] = data[i] ^ key;     // R
            data[i+1] = data[i+1] ^ key; // G
            data[i+2] = data[i+2] ^ key; // B
            
            // 2. Swap R and B channels
            const temp = data[i];
            data[i] = data[i+2];
            data[i+2] = temp;
        } else {
            // Decryption operations (reverse order)
            // 1. Swap R and B channels back
            const temp = data[i];
            data[i] = data[i+2];
            data[i+2] = temp;
            
            // 2. XOR with key again
            data[i] = data[i] ^ key;     // R
            data[i+1] = data[i+1] ^ key; // G
            data[i+2] = data[i+2] ^ key; // B
        }
    }
    
    // For encryption only: Reverse every other row
    if (isEncrypt) {
        const rowSize = canvas.width * 4;
        for (let y = 1; y < canvas.height; y += 2) {
            const start = y * rowSize;
            const end = start + rowSize;
            const row = data.slice(start, end);
            row.reverse();
            for (let i = 0; i < row.length; i++) {
                data[start + i] = row[i];
            }
        }
    }
    
    // Put the processed data back
    ctx.putImageData(imageData, 0, 0);
    
    // Update the processed image
    processedImage.src = canvas.toDataURL();
    currentImageData = canvas.toDataURL();
    downloadBtn.disabled = false;
    
    statusMessage.textContent = isEncrypt 
        ? "Image encrypted successfully!" 
        : "Image decrypted successfully!";
}

function downloadImage() {
    if (!currentImageData) return;
    
    const link = document.createElement('a');
    link.download = 'processed_image.png';
    link.href = currentImageData;
    link.click();
    
    statusMessage.textContent = "Download started...";
}