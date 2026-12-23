export default async ({ cek, Z, bekle, kare, bilgi, kay }) => {
  await Z(() => window.Z.basla('inis', null)); kay('kuruldu'); await bekle(1); await kare(4); await cek('a-rol'); await bilgi();
  await Z(() => { Z.gir = [{ rol: 'deniz' }, { rol: 'aras' }]; }); await bekle(1.2); await Z(() => { Z.gir = [{}, {}]; }); await bekle(2); await kare(4); await cek('a-bas'); await bilgi();
  await Z(() => { Z.yer(0, [0, 0, 31], 0); Z.yer(1, [2.5, 0, 27], 0.4); }); await bekle(1.5); await kare(4); await cek('a-cephe'); await bilgi();
  await Z(() => { Z.adim(1); Z.botlar(); }); for (let i = 0; i < 4; i++) { await bekle(3); await cek('a-savas' + i); } await bilgi();
};
