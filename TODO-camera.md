# TODO: Add Camera Option for Food Donors and Remove Choose File

## Steps to Complete

- [x] Update index.html: Remove the file input (camera-input), add a "Capture Image" button, video element, canvas, and "Capture Photo" button for camera functionality.
- [x] Update script.js: Implement camera access using getUserMedia, display video feed, capture photo to canvas, store as blob, update modal display logic for donors, modify form submission to use captured image instead of file input.
- [x] Handle camera permissions and fallbacks (e.g., alert if camera unavailable).
- [x] Test camera capture on mobile and desktop, verify image processing works with captured blob.
