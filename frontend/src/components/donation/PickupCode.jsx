import { QRCodeSVG } from 'qrcode.react';

export default function PickupCode({ code }) {
  return (
    <div className="mt-6 rounded-xl bg-mint p-5 text-center">
      <p className="font-semibold">Show this to the NGO only when they collect the food</p>
      <div className="mx-auto mt-3 w-fit rounded-lg bg-white p-3">
        <QRCodeSVG value={code} size={180} />
      </div>
      <p className="mt-3 font-mono text-2xl tracking-widest">{code}</p>
    </div>
  );
}