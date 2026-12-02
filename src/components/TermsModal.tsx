// 🔌 PENDIENTE: el texto legal es el de GamerVault (gamervaultlatam.com). Falta el de Imperio.
import React, { useEffect, useMemo } from "react";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
};

type TermBlock =
  | { type: "title"; text: string }
  | { type: "subtitle"; text: string }
  | { type: "meta"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "section"; heading: string; content: TermBlock[] };

function splitLines(text: string) {
  return text
    .split(/\r?\n/g)
    .map((l) => l.trim())
    .filter(Boolean);
}

const RAW_TERMS = `
TÉRMINOS DE USO DE LA PLATAFORMA
“GAMERVAULTLATAM.COM”
Última actualización: 19 de marzo del 2026

La presente política establece los términos y condiciones mediante los cuales Gamervaultlatam (en adelante, la “EMPRESA”) ofrece, a través del sitio web http://gamervaultlatam.com y demás canales digitales oficiales (en adelante, la “Plataforma”), los siguientes servicios (en conjunto, los “Servicios”):

a) Venta y recarga de bienes y monedas virtuales de videojuegos.
b) Venta de códigos, gift cards y otros productos digitales.
c) Venta de accesos, suscripciones o membresías a plataformas de streaming y otros servicios digitales.
d) Cualquier otro servicio o producto digital que se ofrezca a través de la Plataforma.

Al utilizar la Plataforma o crear una cuenta, el usuario (el “Usuario” o el “Cliente”) acepta expresa y plenamente estos Términos de Uso (“Términos”).

1. ACEPTACIÓN Y ALCANCE
1.1. El acceso, navegación, registro y uso de la Plataforma implican la aceptación plena y sin reservas de estos Términos. Si el Usuario no está de acuerdo, deberá abstenerse de utilizar la Plataforma.
1.2. El clic en botones como “Registrarse”, “Comprar”, “Pagar”, “Recargar” o similares constituye manifestación de voluntad y aceptación electrónica de estos Términos.
1.3. Se considerará Usuario de la Plataforma la persona que se registre o proporcione sus datos para realizar alguna compra, responsabilizándose por la veracidad de la información suministrada.

2. CUENTA, REGISTRO Y RESPONSABILIDAD DEL USUARIO
2.1. Algunas secciones de la Plataforma son de libre acceso; otras requieren registro previo y aceptación de estos Términos y de la Política de Tratamiento de Datos Personales.
2.2. El Usuario deberá contar con un correo electrónico válido y una contraseña segura (“Contraseña”), personales e intransferibles. Toda actividad realizada desde la cuenta se presume efectuada por su titular.
2.3. El Usuario se compromete a suministrar datos veraces, completos y actualizados, y a mantenerlos así. La EMPRESA no será responsable por fallas derivadas de datos erróneos o desactualizados.

3. CAPACIDAD LEGAL Y RESTRICCIONES DE EDAD
3.1. Para registrarse, realizar compras y efectuar pagos en la Plataforma, el Usuario debe ser mayor de 18 años y tener capacidad legal para contratar conforme a las leyes colombianas.
3.2. Los menores de 18 años solo podrán usar la Plataforma bajo supervisión y responsabilidad de sus padres o representantes legales. Sin embargo, los medios de pago deberán estar siempre a nombre de personas mayores de edad. La EMPRESA podrá cancelar pedidos cuando existan indicios de uso no autorizado de cuentas o de medios de pago de terceros o de menores de edad.

4. USO PERMITIDO Y PROHIBIDO DE LA PLATAFORMA
4.1. La licencia de uso de la Plataforma es personal, limitada, revocable, no exclusiva y no transferible. El Usuario se compromete a usarla solo para fines lícitos y conforme a estos Términos.
4.2. El Usuario se abstendrá, entre otras conductas, de:
a) Publicar o transmitir contenido ilegal, difamatorio, abusivo, obsceno, discriminatorio o que vulnere derechos de terceros o el orden público.
b) Dañar o intentar dañar a menores de edad o difundir contenido perjudicial para ellos.
c) Infringir derechos de propiedad intelectual, industrial, de imagen, privacidad o cualquier otro derecho de terceros.
d) Suplantar la identidad de terceros o falsear su vínculo con personas o entidades.
e) Intentar acceder sin autorización a cuentas de otros Usuarios o a áreas restringidas de la Plataforma.
f) Introducir virus, malware o cualquier código destinado a dañar o afectar la Plataforma.
g) Usar los Servicios para actividades ilícitas, incluidas el fraude, lavado de activos o financiación del terrorismo.
h) Emplear bots u otros medios automatizados para extraer datos sin autorización.
i) Crear cuentas con datos falsos, incompletos o sin autorización de su titular.
4.3. La EMPRESA podrá suspender, bloquear o eliminar cuentas que incumplan estas obligaciones, sin perjuicio de las acciones legales a que haya lugar.

5. CONTENIDO GENERADO POR EL USUARIO
5.1. Todo contenido que el Usuario publique o comparta en la Plataforma es de su exclusiva responsabilidad. La EMPRESA no garantiza la exactitud ni legalidad de dicho contenido.
5.2. La EMPRESA podrá moderar, limitar, editar o eliminar contenido que considere, de buena fe, contrario a la ley, a estos Términos o a derechos de terceros, o cuando así lo ordene una autoridad competente.
5.3. Al publicar contenido, el Usuario otorga a la EMPRESA una licencia no exclusiva, mundial y gratuita para usarlo en relación con la operación de la Plataforma, respetando la normativa de datos personales y propiedad intelectual.

6. PAGOS Y MEDIOS DE PAGO
6.1. La Plataforma podrá ofrecer, entre otros, los siguientes medios de pago:
• Transferencias o depósitos bancarios.
• Pasarelas de pago autorizadas.
• Pagos con criptoactivos a través de Binance o Binance Pay u otros proveedores habilitados.
6.2. Pagos con Binance / Binance Pay
Cuando el Usuario elija Binance / Binance Pay declara ser titular de la cuenta utilizada y cumplir con los procesos de verificación exigidos por Binance. La relación respecto del uso de Binance se rige por sus propios términos y condiciones, independientes de los presentes Términos.
La EMPRESA no solicita ni almacena credenciales de acceso a Binance. La recarga o entrega del producto digital se realizará cuando exista confirmación de pago exitoso por parte de Binance o del proveedor correspondiente.
6.3. El Usuario se compromete a pagar el precio total de los productos o Servicios, incluyendo impuestos y cargos informados. En caso de falta de pago o pago incompleto, la EMPRESA podrá cancelar o anular la transacción.
6.4. Los productos digitales (créditos, ítems, gift cards, etc.) no tienen valor monetario fuera del entorno de los juegos o servicios para los que se adquieren y no constituyen depósitos ni dinero electrónico.

7. PROPIEDAD INTELECTUAL
El sitio web http://gamervaultlatam.com, su diseño, código, textos, gráficos, logotipos, bases de datos y demás elementos son propiedad de la EMPRESA o de terceros licenciantes. El Usuario solo recibe una licencia de uso limitada y personal para acceder y utilizar la Plataforma conforme a estos Términos.
Las marcas, nombres comerciales y otros signos distintivos de Gamervaultlatam y de terceros incluidos en la Plataforma están protegidos por la normativa aplicable y no podrán utilizarse sin autorización previa y expresa de sus titulares.

8. CONTENIDOS, SERVICIOS Y ENLACES DE TERCEROS
La Plataforma puede incluir publicidad, contenidos o enlaces a sitios web de terceros. Dichos terceros son exclusivamente responsables por sus contenidos y servicios. El acceso a páginas externas se realiza bajo responsabilidad del Usuario. La inclusión de enlaces no implica respaldo ni recomendación por parte de la EMPRESA.

9. ENLACES HACIA GAMERVAULTLATAM.COM
Se permite enlazar a http://gamervaultlatam.com siempre que no se perjudique la imagen o reputación de la Plataforma, que no se empleen técnicas que generen confusión (como framing) y que no se enlacen directamente contenidos o secciones restringidas sin autorización. No se permiten enlaces desde sitios con contenidos ilícitos, violentos o contrarios a la moral y a las buenas costumbres.

10. MODIFICACIONES DE LA PLATAFORMA Y DE LOS TÉRMINOS
La EMPRESA podrá modificar, actualizar, suspender o eliminar, en cualquier momento, la Plataforma o los Servicios, así como estos Términos. Las nuevas versiones se publicarán en http://gamervaultlatam.com indicando la fecha de actualización. El uso continuado de la Plataforma después de dichas modificaciones implica aceptación de los nuevos Términos.

11. SUSPENSIÓN Y CIERRE DE CUENTAS Y SERVICIOS
La EMPRESA podrá suspender temporalmente o cerrar definitivamente la cuenta de un Usuario en caso de incumplimiento de estos Términos, detección de actividades fraudulentas o ilícitas, uso indebido de la Plataforma o por requerimiento de autoridad competente. La terminación de la cuenta puede implicar la pérdida de acceso a productos digitales asociados, sin obligación de reembolso, salvo que la ley disponga lo contrario.

12. SEGURIDAD
La EMPRESA implementará medidas razonables de seguridad técnicas y organizativas para proteger la información y la operación de la Plataforma; sin embargo, no puede garantizar un entorno totalmente libre de riesgos. En la medida permitida por la ley, la EMPRESA no será responsable por daños derivados de fallas técnicas, interrupciones del servicio, ataques informáticos u otros eventos fuera de su control razonable.

13. LEY APLICABLE Y JURISDICCIÓN
Estos Términos se rigen por las leyes de la República de Colombia. Los conflictos que surjan en relación con la Plataforma o los Servicios podrán ser sometidos a la Superintendencia de Industria y Comercio mediante las acciones de protección al consumidor, o a los jueces de la República de Colombia en el domicilio del consumidor o en el lugar de cumplimiento de la obligación, según la normativa procesal vigente.

14. ACEPTACIÓN FINAL
Al registrarse, navegar o utilizar la Plataforma http://gamervaultlatam.com, el Usuario declara que ha leído, comprendido y aceptado íntegramente estos Términos de Uso y se compromete a cumplirlos.

15. COMISIONES DE PAGO
El Usuario acepta expresamente que las comisiones, cargos operativos, costos transaccionales o tarifas que solicite el medio de pago utilizado para realizar la recarga o compra, incluyendo medios electrónicos, serán asumidos y pagados por el Usuario y no por la EMPRESA. Al completar la transacción, el Usuario declara conocer y aceptar dichos costos adicionales cuando resulten aplicables.
`.trim();

function parseTermsToBlocks(raw: string): TermBlock[] {
  const lines = splitLines(raw);

  const blocks: TermBlock[] = [];

  // Header (primeras 3 líneas esperadas)
  const title = lines[0] ?? "Términos y condiciones";
  const subtitle = lines[1] ?? "";
  const meta = lines[2] ?? "";

  blocks.push({ type: "title", text: title });
  if (subtitle) blocks.push({ type: "subtitle", text: subtitle });
  if (meta) blocks.push({ type: "meta", text: meta });

  // Restante: parseo simple por secciones numeradas "1. " y listas "•" / "a)"
  let i = 3;
  let currentSection: { heading: string; content: TermBlock[] } | null = null;

  const flushSection = () => {
    if (currentSection) {
      blocks.push({
        type: "section",
        heading: currentSection.heading,
        content: currentSection.content,
      });
      currentSection = null;
    }
  };

  const isSectionHeading = (l: string) => /^\d+\.\s+/.test(l);
  const isBullet = (l: string) => /^•\s+/.test(l);
  const isLetterItem = (l: string) =>
    /^[a-z]\)\s+/.test(l) || /^\d+\.\d+\.\s+/.test(l);

  while (i < lines.length) {
    const line = lines[i];

    if (isSectionHeading(line)) {
      flushSection();
      currentSection = { heading: line, content: [] };
      i++;
      continue;
    }

    const target = currentSection ? currentSection.content : blocks;

    // bullets con "•"
    if (isBullet(line)) {
      const items: string[] = [];
      while (i < lines.length && isBullet(lines[i])) {
        items.push(lines[i].replace(/^•\s+/, "").trim());
        i++;
      }
      target.push({ type: "list", items });
      continue;
    }

    // items a) b) o 2.1. etc: los guardamos como lista también si vienen seguidos
    if (isLetterItem(line)) {
      const items: string[] = [];
      while (i < lines.length && isLetterItem(lines[i])) {
        items.push(lines[i].trim());
        i++;
      }
      target.push({ type: "list", items });
      continue;
    }

    // párrafos: agrupar hasta próximo heading o lista
    const paras: string[] = [];
    while (
      i < lines.length &&
      !isSectionHeading(lines[i]) &&
      !isBullet(lines[i]) &&
      !isLetterItem(lines[i])
    ) {
      paras.push(lines[i]);
      i++;
    }
    if (paras.length) {
      target.push({ type: "paragraph", text: paras.join(" ") });
    }
  }

  flushSection();
  return blocks;
}

const TermsModal: React.FC<Props> = ({ open, onClose }) => {
  // cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // bloquear scroll
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const blocks = useMemo(() => parseTermsToBlocks(RAW_TERMS), []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center p-4 md:p-12">
      <div
        className="fixed inset-0 bg-[#090b0f]/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-4xl bg-[#090b0f] border border-[#d4a843]/20 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#d4a843]/20 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-white text-base sm:text-lg font-semibold truncate">
              Términos y condiciones
            </h3>
            <p className="text-xs sm:text-sm text-white truncate">
              GAMERVAULTLATAM.COM
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center h-10 w-10 rounded-xl border border-[#d4a843]/20 hover:bg-[#d4a843]/10 text-white hover:text-[#d4a843] transition-all"
            aria-label="Cerrar"
            title="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 max-h-[72vh] overflow-y-auto">
          <div className="space-y-4 text-sm text-[#E5E7EB] leading-relaxed">
            {blocks.map((b, idx) => {
              if (b.type === "title") {
                return (
                  <div key={idx} className="mb-2">
                    <h1 className="text-white text-lg sm:text-xl font-semibold">
                      {b.text}
                    </h1>
                  </div>
                );
              }

              if (b.type === "subtitle") {
                return (
                  <p key={idx} className="text-white font-medium">
                    {b.text}
                  </p>
                );
              }

              if (b.type === "meta") {
                return (
                  <p key={idx} className="text-white text-xs sm:text-sm">
                    {b.text}
                  </p>
                );
              }

              if (b.type === "paragraph") {
                return (
                  <p key={idx} className="text-white">
                    {b.text}
                  </p>
                );
              }

              if (b.type === "list") {
                return (
                  <ul
                    key={idx}
                    className="list-disc pl-5 space-y-1 text-white">
                    {b.items.map((it, j) => (
                      <li key={j}>{it}</li>
                    ))}
                  </ul>
                );
              }

              if (b.type === "section") {
                return (
                  <section
                    key={idx}
                    className="rounded-xl border border-[#d4a843]/15 bg-[#090b0f]/30 p-4">
                    <h4 className="text-white font-semibold mb-2">
                      {b.heading}
                    </h4>

                    <div className="space-y-3">
                      {b.content.map((c, k) => {
                        if (c.type === "paragraph") {
                          return (
                            <p key={k} className="text-white">
                              {c.text}
                            </p>
                          );
                        }
                        if (c.type === "list") {
                          return (
                            <ul
                              key={k}
                              className="list-disc pl-5 space-y-1 text-white">
                              {c.items.map((it, j) => (
                                <li key={j}>{it}</li>
                              ))}
                            </ul>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </section>
                );
              }

              return null;
            })}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center h-10 rounded-xl px-5 bg-[#d4a843] hover:bg-[#f0d58a] font-bold text-[#090b0f] border border-[#d4a843]/20 transition-all">
                Entendido
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
