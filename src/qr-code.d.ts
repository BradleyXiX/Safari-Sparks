declare module "qrcode-terminal/vendor/QRCode/index.js" {
  export default class QRCode {
    constructor(version: number, correctionLevel: number);
    modules: boolean[][];
    addData(data: string): void;
    make(): void;
    getModuleCount(): number;
  }
}
