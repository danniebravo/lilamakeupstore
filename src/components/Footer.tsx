export default function Footer() {
  return (
    <footer className="bg-vino text-fondo">
      {/* pb-28 en móvil: el botón flotante de WhatsApp no debe tapar el último texto */}
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-14 pb-28 md:grid-cols-3 md:px-12 md:py-14">
        <div>
          <p className="font-display text-2xl">LILA Makeup Store</p>
          <p className="mt-2 text-sm opacity-80">Túquerres, Nariño · Tienda de maquillaje, favoritos del momento.</p>
        </div>
        <div>
          <p className="label">Cómo comprar</p>
          <p className="mt-3 text-sm opacity-80">Elige tus productos, escríbenos por WhatsApp y confirma tu pedido. Pagas con Nequi (312 4477123) o en efectivo.</p>
        </div>
        <div>
          <p className="label">Contacto</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a className="link-grow inline-flex min-h-11 items-center" href="https://wa.me/573124477123">WhatsApp +57 312 4477123</a></li>
            <li><a className="link-grow inline-flex min-h-11 items-center" href="https://www.instagram.com/lilaa__makeupstore/" target="_blank" rel="noreferrer">@lilaa__makeupstore</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
