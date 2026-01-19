export class CameraService {
  private stream: MediaStream | null = null;

  async start(): Promise<MediaStream> {
    if (this.stream?.active) {
      return this.stream;
    }

    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        facingMode: 'user',
      },
      audio: false,
    });

    return this.stream;
  }

  stop(): void {
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = null;
  }

  isActive(): boolean {
    return !!this.stream?.active;
  }
}