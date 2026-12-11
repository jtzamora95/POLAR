import type { CategoryId, Question } from '../types';
import type { Row } from './row';
import { RELACIONES } from './extra/relaciones';
import { DINERO } from './extra/dinero';
import { BELLEZA } from './extra/belleza';
import { SEXO } from './extra/sexo';
import { TRABAJO } from './extra/trabajo';
import { INTELIGENCIA } from './extra/inteligencia';
import { FAMILIA } from './extra/familia';
import { MORAL } from './extra/moral';
import { SOCIEDAD } from './extra/sociedad';
import { ABSURDO } from './extra/absurdo';

const block = (category: CategoryId, rows: Row[]): Omit<Question, 'id'>[] =>
  rows.map(([level, text, optionA, optionB, emojiA, emojiB]) => ({
    category, level, text, optionA, optionB, emojiA, emojiB,
  }));

const RAW: Omit<Question, 'id'>[] = [
  ...block('relaciones', [
    [3, 'Amor sin amigos', 'Pareja perfecta, pero nunca más ves a tus amigos', 'Soltero para siempre, con tus amigos de toda la vida', '💑', '🎉'],
    [4, 'Toda la verdad', 'Que tu pareja te cuente absolutamente todo de su pasado', 'Vivir tranquilo sin saber nada de su pasado', '🗣️', '🙈'],
    [5, 'Infidelidad', 'Ser infiel una vez y que nunca se descubra', 'Descubrir que tu pareja te fue infiel una vez', '🤫', '💔'],
    [3, 'Transparencia total', 'Mostrarle tu historial de WhatsApp a tu pareja', 'Que tu pareja lea tus pensamientos durante un día', '📱', '🧠'],
    [4, 'El ex eterno', 'Ser mejor amigo de tu ex para siempre', 'No volver a saber nada de tu ex nunca más', '🤝', '👋'],
    [3, 'Terceros en discordia', 'Tu pareja tiene un mejor amigo muy cercano', 'Tu pareja habla todos los días con su ex', '👫', '📞'],
    [2, 'Intensidad vs. tiempo', 'Amor intensísimo que dura 2 años', 'Cariño tranquilo que dura 50 años', '🔥', '🌳'],
    [4, 'Fecha de caducidad', 'Saber que tu pareja te dejará en 3 años', 'Que te deje de sorpresa, sin aviso', '⏳', '😱'],
    [3, 'Palabras o hechos', 'Pareja que dice "te amo" mil veces y nunca hace planes', 'Pareja que nunca lo dice pero siempre está', '🗨️', '🛠️'],
    [4, 'Historial de búsqueda', 'Que tu pareja vea tu historial de búsquedas de toda la vida', 'Ver tú el historial de búsquedas de tu pareja', '🔍', '👀'],
    [3, 'Celos', 'Pareja muy celosa que te cuida mucho', 'Pareja nada celosa que casi nunca pregunta', '😠', '😎'],
  ]),
  ...block('dinero', [
    [3, '¿Plata o cariño?', 'Ser millonario, pero que nadie te quiera', 'Ser pobre, pero con una familia increíble', '💰', '🏠'],
    [3, 'Dinero con condición', 'Ganar 10 millones de pesos y no volver a viajar nunca', 'Mantener tu vida actual tal cual', '💵', '🧳'],
    [2, 'Poco o mucho', 'Ganar 1 millón al mes de por vida', 'Recibir 100 millones de una sola vez', '📆', '🎁'],
    [4, 'Herencia manchada', 'Heredar una fortuna de alguien que odiabas', 'Ganar lo mismo con 20 años de trabajo duro', '⚰️', '⛏️'],
    [3, 'Sueldos al desnudo', 'Que todos sepan cuánto ganas', 'Saber cuánto gana cada persona que conoces', '👁️', '🔎'],
    [3, 'Lujos raros', 'Auto de lujo, pero viviendo en una pieza', 'Mansión, pero andando en micro', '🏎️', '🚌'],
    [5, 'Precio de la lealtad', 'Aceptar 50 millones por terminar con tu mejor amigo', 'Rechazarlos y conservar la amistad', '💸', '🫂'],
    [2, 'Rico tarde o temprano', 'Ser rico a los 25 y aburrirte', 'Ser rico a los 60 tras toda una vida de lucha', '🚀', '🐢'],
    [3, 'Casa propia', 'Comprar la casa soñada y deber 30 años', 'Arrendar toda la vida sin deudas', '🏡', '🔑'],
    [4, 'La suerte', 'Ganarte el Loto y perderlo todo en 5 años', 'No ganarlo nunca y vivir estable', '🎰', '🧱'],
    [3, 'Comida o cuentas', 'Nunca más pagar cuentas, pero comer lo mismo siempre', 'Pagar todo, pero comer lo que quieras', '🧾', '🍣'],
  ]),
  ...block('belleza', [
    [3, 'Cara o cerebro', 'Ser muy atractivo, pero que todos subestimen tu mente', 'Ser común, pero que todos respeten tu inteligencia', '😍', '🧐'],
    [4, 'Pareja ideal', 'Pareja espectacular pero aburridísima', 'Pareja normal pero la persona más divertida', '🤩', '😂'],
    [3, 'Eterna juventud', 'Verte 10 años más joven hasta los 80', 'Tener salud perfecta hasta los 80 aunque aparentes tu edad', '🧴', '💪'],
    [4, 'Foto vs. realidad', 'Salir perfecto en fotos, pero normal en persona', 'Verte increíble en persona, pero mal en fotos', '📸', '🪞'],
    [3, 'Espejos y fotos', 'Nunca más poder mirarte en un espejo', 'Nunca más poder ver fotos tuyas', '🪞', '🖼️'],
    [5, 'Belleza solitaria', 'Ser la persona más guapa de tu ciudad, pero sin amigos reales', 'Ser del montón, pero con amigos leales', '👑', '🤗'],
    [2, 'Un cambio gratis', 'Cambiar una parte de tu cuerpo por la que quieras', 'Cambiar tu voz por la de alguien famoso', '🧬', '🎤'],
    [3, 'Bisturí infinito', 'Operaciones estéticas gratis e ilimitadas', 'Que nunca más te importe tu aspecto', '💉', '🧘'],
    [4, 'Comida sin culpa', 'Comer lo que quieras sin engordar, pero todo sabe a nada', 'Comer rico y cuidarte toda la vida', '🍕', '🥗'],
    [3, 'Pelo o plata', 'Quedarte calvo a los 30, pero con plata', 'Tener pelo siempre, pero con plata promedio', '👨‍🦲', '💇'],
  ]),
  ...block('sexo', [
    [4, 'Química o charla', 'Química brutal con alguien con quien no puedes conversar', 'Conversación brillante con química tibia', '🔥', '💬'],
    [3, 'Primera cita', 'Cena carísima en la primera cita, pagando tú', 'Completos en la plaza con alguien que te encanta', '🍷', '🌭'],
    [4, 'Cifras incómodas', 'Saber con cuántas personas ha estado tu pareja', 'No saberlo nunca', '🔢', '🤐'],
    [5, 'Historial público', 'Que todos conozcan tu historial de citas', 'Que todos conozcan tu peor cita', '📖', '🤦'],
    [3, 'Ghosting', 'Ghostear a alguien que te gusta', 'Que te ghostee alguien que te gusta', '👻', '🫥'],
    [3, 'Calidad o cantidad', 'Una cita perfecta al mes', 'Diez citas mediocres al mes', '🌹', '📅'],
    [4, 'Match peligroso', 'Que tu match de app sea amigo de tu ex', 'Que tu match sea tu jefe', '📲', '👔'],
    [5, 'Triángulos', 'Salir con el mejor amigo de tu ex', 'Salir con el ex de tu mejor amigo', '🔄', '🔁'],
    [4, 'Mensaje fatal', 'Mandarle un mensaje romántico a la persona equivocada', 'Recibir uno que claramente no era para ti', '📤', '📥'],
    [2, 'Convivencia', 'Pareja que ronca como motor', 'Pareja que se queda con todas las sábanas', '😴', '🛏️'],
  ]),
  ...block('trabajo', [
    [3, 'Plata vs. pasión', 'Trabajo que odias ganando 10 millones al mes', 'Trabajo que amas ganando 1 millón', '🤑', '😍'],
    [3, 'Tiempo es oro', 'Ganar el doble sin vacaciones nunca', 'Ganar lo mismo con 3 meses de vacaciones', '⏰', '🏖️'],
    [4, 'El peor jefe', 'Jefe brillante pero cruel', 'Jefe amable pero incompetente', '😈', '🙃'],
    [4, 'Chats privados', 'Que tus compañeros lean tus chats del trabajo', 'Que tu jefe lea tus chats del trabajo', '👥', '🧑‍💼'],
    [2, 'Dónde trabajar', 'Teletrabajo para siempre, solo en tu casa', 'Oficina frente al mar, pero 100% presencial', '🏠', '🌊'],
    [3, 'Poder y cariño', 'Ser el jefe que todos odian', 'Ser el empleado que todos quieren', '👑', '🥰'],
    [5, 'Soplón', 'Delatar a un compañero que robó y quedar como soplón', 'Callar aunque eso te perjudique', '🚨', '🤫'],
    [3, 'Semana corta', 'Semana de 4 días con sueldo 20% menor', 'Semana normal con sueldo 20% mayor', '🗓️', '📈'],
    [4, 'Ascenso dudoso', 'Ascenso inmediato a cambio de un favor poco ético', 'Seguir igual con la conciencia tranquila', '🪜', '😌'],
    [2, 'Salto al vacío', 'Renunciar mañana sin ningún plan', 'Que te despidan con buena indemnización', '🪂', '📦'],
  ]),
  ...block('inteligencia', [
    [3, 'Cerebro o corazón', 'Ser el más inteligente de la sala siempre', 'Ser el más querido de la sala siempre', '🧠', '❤️'],
    [4, 'Saber o decir', 'Saberlo todo pero comunicarlo pésimo', 'Hablar perfecto pero saber poco', '📚', '🎙️'],
    [3, 'Superpoder mental', 'Memoria fotográfica', 'Creatividad ilimitada', '📷', '🎨'],
    [4, 'Genio solitario', 'Ser un genio y vivir aislado', 'Ser promedio y estar siempre rodeado de gente', '🔬', '🎊'],
    [5, 'Pareja polémica', 'Salir con alguien extremadamente atractivo pero sin inteligencia', 'Salir con alguien poco atractivo pero brillante', '🥵', '🤓'],
    [3, 'Talento a elegir', 'Dominar 10 idiomas', 'Dominar 10 instrumentos', '🗣️', '🎸'],
    [4, 'Detector de mentiras', 'Saber siempre cuándo te mienten, incluso tu pareja', 'Mentir sin que nadie lo note jamás', '🕵️', '🎭'],
    [3, 'Humor o IQ', 'Ser la persona más graciosa', 'Ser la persona más inteligente', '😂', '🎓'],
    [2, 'Nota o saber', 'Sacar siempre 7 sin aprender nada', 'Estudiar mucho, sacar 5 y aprenderlo todo', '💯', '📖'],
    [4, 'Olvido', 'Perder todos tus recuerdos', 'Que todos tus conocidos olviden quién eres', '🧠', '👻'],
  ]),
  ...block('familia', [
    [3, 'Navidad', 'Pasar cada Navidad con tu familia política', 'Pasar cada Navidad solo y en paz', '🎄', '🛋️'],
    [4, 'Vida abierta', 'Que tus papás conozcan toda tu vida amorosa', 'Que tus hijos conozcan toda tu juventud', '👨‍👩‍👦', '🧒'],
    [5, 'Familiar tóxico', 'Cortar con un familiar tóxico y perder a la familia entera', 'Aguantarlo toda la vida por mantener la paz', '✂️', '🕊️'],
    [3, 'Suegros', 'Vivir 1 año con tus suegros', 'Que tus suegros vivan 1 año contigo', '🏠', '🚪'],
    [3, 'Paternidad', 'Tener hijos joven y con poca plata', 'Tenerlos tarde pero con todo resuelto', '👶', '⌛'],
    [4, 'Casa llena', 'Que tu familia viva contigo para siempre', 'No verlos nunca más, pero ser feliz', '🏘️', '🏝️'],
    [2, 'Rituales', 'Almuerzo familiar todos los domingos', 'Viaje familiar obligatorio de una semana al año', '🍖', '🚐'],
    [4, 'Jefa familiar', 'Que tu mamá sea tu jefa', 'Que tu suegra sea tu jefa', '👩‍💼', '👵'],
    [5, 'Secreto de familia', 'Descubrir un secreto familiar que lo cambia todo', 'Vivir sin saber nunca la verdad', '🗝️', '🌫️'],
    [3, 'Espejo', 'Tener un gemelo idéntico', 'Ser hijo único y tenerlo todo', '👯', '🧍'],
  ]),
  ...block('moral', [
    [5, 'Mentira leal', 'Mentir para salvar a un amigo de la cárcel', 'Decir la verdad y que pague', '🤥', '⚖️'],
    [4, 'Billetera encontrada', 'Quedarte con una billetera llena y sin documentos', 'Entregarla en una comisaría', '👛', '👮'],
    [5, 'Error expuesto', 'Que se sepa tu peor error', 'Que se sepa el peor error de alguien que quieres', '📢', '🫣'],
    [5, 'Fecha final', 'Saber la fecha de tu muerte', 'Saber la fecha de muerte de quien más quieres', '🗓️', '🕯️'],
    [4, 'Trampa perfecta', 'Ganar haciendo trampa sin que nadie lo sepa', 'Perder con la frente en alto', '🏆', '🙂'],
    [3, 'Mensajero', 'Contarle a un amigo que su pareja lo engaña', 'Quedarte callado', '📣', '🤐'],
    [4, 'Piadosa o cruel', 'Una mentira piadosa que lo hace feliz para siempre', 'Una verdad dolorosa que lo libera', '🧸', '💥'],
    [5, 'Dilema del tranvía', 'Sacrificar a 1 desconocido para salvar a 5', 'No intervenir y dejar que ocurra', '🚋', '🛑'],
    [3, 'Perdón', 'Perdonar una traición de tu mejor amigo', 'No perdonar y perderlo para siempre', '🕊️', '🚫'],
    [4, 'Imagen', 'Ser querido pero falso', 'Ser odiado pero auténtico', '🎭', '🔥'],
    [5, 'Secreto en venta', 'Contar tu mayor secreto en TV por 20 millones', 'Guardarlo para siempre', '📺', '🔒'],
  ]),
  ...block('sociedad', [
    [4, 'País a elegir', 'Vivir en un país rico pero muy desigual', 'Vivir en un país pobre pero muy igualitario', '🏙️', '🌾'],
    [2, 'Elecciones', 'Voto obligatorio', 'Voto voluntario', '🗳️', '🙋'],
    [3, 'Sin pantallas', 'Un mundo sin redes sociales', 'Un mundo sin streaming ni Netflix', '📵', '📺'],
    [3, 'Verdad total', 'Que todos digan siempre la verdad', 'Que todos puedan guardar secretos', '🔦', '🤫'],
    [4, 'Fama maldita', 'Ser famoso por algo vergonzoso', 'Ser desconocido y feliz', '🤳', '🌿'],
    [4, 'Privacidad', 'Vivir con tu celular 100% público', 'Vivir con cámaras transmitiendo en tu casa', '📱', '📹'],
    [3, 'Gratis', 'Transporte público gratis para siempre', 'Internet gratis para siempre', '🚇', '🌐'],
    [4, 'Desconexión', 'Una semana sin internet', 'Un mes sin salir de casa', '🔌', '🔒'],
    [3, 'Cancelación', 'Ser cancelado injustamente en redes', 'Ser ignorado por completo', '🚫', '🔇'],
    [5, 'Futuro', 'Vivir 200 años en un mundo peor', 'Vivir 80 años en un mundo mejor', '🧓', '🌈'],
    [5, 'Seguridad', 'Cero delincuencia pero con vigilancia total', 'Libertad total con el riesgo actual', '👁️', '🗽'],
  ]),
  ...block('absurdo', [
    [1, 'Superpoder raro', 'Hablar con los animales, pero que te odien', 'Volar, pero solo a 1 metro del suelo', '🦜', '🛸'],
    [1, 'Cuerpo extraño', 'Estornudar confeti', 'Llorar chocolate', '🎉', '🍫'],
    [2, 'Género de vida', 'Vivir en una película de terror', 'Vivir en una comedia romántica', '🧟', '💕'],
    [2, 'Batalla épica', 'Pelear con 100 caballos del tamaño de un pato', 'Pelear con 1 pato del tamaño de un caballo', '🐎', '🦆'],
    [1, 'Voz y risa', 'Voz de dibujo animado para siempre', 'Risa de bocina para siempre', '🐭', '📯'],
    [2, 'Sin necesidades', 'No necesitar dormir nunca', 'No necesitar comer nunca', '🦉', '🍽️'],
    [2, 'Tiempo', 'Viajar al pasado', 'Viajar al futuro', '⏪', '⏩'],
    [3, 'Isla desierta', 'Un año en una isla desierta con tu ex', 'Un año en una isla desierta con tu jefe', '🏝️', '🥥'],
    [1, 'Mentiroso detectable', 'Que se te caiga un diente cada vez que mientas', 'Que se te ponga roja la cara cada vez que mientas', '🦷', '😳'],
    [2, 'Pérdida total', 'Perder tu celular para siempre', 'Perder tu billetera para siempre', '📵', '👛'],
    [2, 'Truco de magia', 'Ser invisible cuando quieras', 'Teletransportarte a cualquier lugar', '🫥', '🌀'],
  ]),
  // ── Ampliación (IDs nuevos al final para no romper progreso ni retos guardados) ──
  ...block('relaciones', RELACIONES),
  ...block('dinero', DINERO),
  ...block('belleza', BELLEZA),
  ...block('sexo', SEXO),
  ...block('trabajo', TRABAJO),
  ...block('inteligencia', INTELIGENCIA),
  ...block('familia', FAMILIA),
  ...block('moral', MORAL),
  ...block('sociedad', SOCIEDAD),
  ...block('absurdo', ABSURDO),
];

export const QUESTIONS: Question[] = RAW.map((q, i) => ({
  ...q,
  id: `q${String(i + 1).padStart(3, '0')}`,
}));
