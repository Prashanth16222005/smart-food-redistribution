# TODO: Implement Camera Functionality for Food Donors

## Steps to Complete

- [x] Update script.js: Remove references to non-existent 'camera-input' element.
- [x] Update script.js: Add startCamera() function to request camera access and display video feed.
- [x] Update script.js: Add capturePhoto() function to capture photo from video to canvas, convert to blob, store in capturedImageBlob, and stop stream.
- [x] Update script.js: Add stopCamera() function to stop media stream.
- [x] Update script.js: Update modal display logic for donors to show 'capture-image-btn' and hide video/canvas initially.
- [x] Update script.js: Add event listeners for 'capture-image-btn' (start camera) and 'capture-photo-btn' (capture photo).
- [x] Update script.js: Handle camera permissions and alert if unavailable.
- [x] Update script.js: Ensure stream is stopped on modal close or form reset.
- [x] Test camera capture on mobile and desktop, verify image processing works with captured blob.
