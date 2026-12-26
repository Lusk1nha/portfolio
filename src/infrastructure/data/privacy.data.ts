import type { Language } from "@/domain/value-objects/Language"

interface PrivacySection {
  readonly title: string
  readonly items: readonly string[]
}

interface PrivacyText {
  readonly title: string
  readonly intro: string
  readonly updated: string
  readonly sections: readonly PrivacySection[]
  readonly links: string
}

/** Keep in step with index.html, main.tsx, api/contact.ts and the CSP. */
export const PRIVACY_UPDATED = "2026-12-26"

export const PRIVACY_LINKS = [
  {
    label: "Microsoft",
    href: "https://privacy.microsoft.com/privacystatement",
  },
  { label: "Vercel", href: "https://vercel.com/legal/privacy-policy" },
] as const

export const PRIVACY: Record<Language, PrivacyText> = {
  en: {
    title: "Privacy",
    intro:
      "This is a personal portfolio. It has no accounts and no ads. Here is what it records about a visit, and why.",
    updated: "Last updated",
    sections: [
      {
        title: "How the site is used",
        items: [
          "Microsoft Clarity records clicks, scrolling, page views and session replays, along with technical data such as browser, device and approximate location. I use it to see what is confusing or broken.",
          "Clarity stores the cookies _clck (one year) and _clsk (one day) to recognise the same browser across pages and visits. Microsoft also sets its own identifiers on clarity.ms, such as CLID and MUID, which can last just over a year. Microsoft processes this data.",
          "What you type in the contact form is masked before it reaches Clarity.",
          "Vercel, which hosts the site, measures page views and loading speed without cookies.",
        ],
      },
      {
        title: "When you send a message",
        items: [
          "Your name, email and message are sent to my inbox through Resend, and I use them only to reply.",
          "Your IP address may be kept for a short time to limit repeated submissions.",
        ],
      },
      {
        title: "What stays in your browser",
        items: [
          "Your theme and language, so the site opens the way you left it.",
          "A session cookie named booted, so the opening animation plays only once.",
        ],
      },
      {
        title: "Your choices",
        items: [
          "To avoid being recorded, block clarity.ms with your browser or a content blocker. The site works the same.",
          "You can clear the cookies and saved preferences in your browser at any time.",
          "To ask what I hold about you, or to have it deleted, write to me.",
        ],
      },
    ],
    links: "Privacy policies of the services",
  },
  pt: {
    title: "Privacidade",
    intro:
      "Este é um portfólio pessoal, sem contas e sem anúncios. Aqui está o que ele registra sobre uma visita e por quê.",
    updated: "Última atualização",
    sections: [
      {
        title: "Como o site é usado",
        items: [
          "O Microsoft Clarity registra cliques, rolagem, páginas vistas e a reprodução da sessão, além de dados técnicos como navegador, dispositivo e localização aproximada. Uso isso para ver o que está confuso ou quebrado.",
          "O Clarity grava os cookies _clck (um ano) e _clsk (um dia) para reconhecer o mesmo navegador entre páginas e visitas. A Microsoft também grava identificadores próprios em clarity.ms, como CLID e MUID, que podem durar pouco mais de um ano. Esses dados são processados pela Microsoft.",
          "O que você digita no formulário de contato é mascarado antes de chegar ao Clarity.",
          "A Vercel, que hospeda o site, mede páginas vistas e velocidade de carregamento sem cookies.",
        ],
      },
      {
        title: "Quando você envia uma mensagem",
        items: [
          "Seu nome, email e mensagem chegam à minha caixa de entrada pelo Resend, e uso esses dados apenas para responder.",
          "Seu endereço IP pode ser guardado por pouco tempo para limitar envios repetidos.",
        ],
      },
      {
        title: "O que fica no seu navegador",
        items: [
          "Seu tema e idioma, para o site abrir do jeito que você deixou.",
          "Um cookie de sessão chamado booted, para a animação de abertura aparecer só uma vez.",
        ],
      },
      {
        title: "Suas escolhas",
        items: [
          "Para não ser gravado, bloqueie clarity.ms no navegador ou em um bloqueador de conteúdo. O site funciona igual.",
          "Você pode apagar os cookies e as preferências salvas no navegador quando quiser.",
          "Para saber o que tenho sobre você, ou pedir que eu apague, escreva para mim.",
        ],
      },
    ],
    links: "Políticas de privacidade dos serviços",
  },
  es: {
    title: "Privacidad",
    intro:
      "Este es un portafolio personal, sin cuentas y sin anuncios. Esto es lo que registra sobre una visita y por qué.",
    updated: "Última actualización",
    sections: [
      {
        title: "Cómo se usa el sitio",
        items: [
          "Microsoft Clarity registra clics, desplazamiento, páginas vistas y la reproducción de la sesión, además de datos técnicos como navegador, dispositivo y ubicación aproximada. Lo uso para ver qué resulta confuso o está roto.",
          "Clarity guarda las cookies _clck (un año) y _clsk (un día) para reconocer el mismo navegador entre páginas y visitas. Microsoft también guarda identificadores propios en clarity.ms, como CLID y MUID, que pueden durar algo más de un año. Microsoft procesa estos datos.",
          "Lo que escribes en el formulario de contacto se enmascara antes de llegar a Clarity.",
          "Vercel, que aloja el sitio, mide páginas vistas y velocidad de carga sin cookies.",
        ],
      },
      {
        title: "Cuando envías un mensaje",
        items: [
          "Tu nombre, email y mensaje llegan a mi bandeja de entrada a través de Resend, y los uso solo para responder.",
          "Tu dirección IP puede guardarse por poco tiempo para limitar envíos repetidos.",
        ],
      },
      {
        title: "Lo que queda en tu navegador",
        items: [
          "Tu tema e idioma, para que el sitio se abra como lo dejaste.",
          "Una cookie de sesión llamada booted, para que la animación inicial aparezca una sola vez.",
        ],
      },
      {
        title: "Tus opciones",
        items: [
          "Para que no se grabe tu visita, bloquea clarity.ms en el navegador o con un bloqueador de contenido. El sitio funciona igual.",
          "Puedes borrar las cookies y las preferencias guardadas en tu navegador cuando quieras.",
          "Para saber qué datos tuyos tengo, o pedir que los borre, escríbeme.",
        ],
      },
    ],
    links: "Políticas de privacidad de los servicios",
  },
  fr: {
    title: "Confidentialité",
    intro:
      "Ce site est un portfolio personnel, sans comptes ni publicité. Voici ce qu'il enregistre lors d'une visite, et pourquoi.",
    updated: "Dernière mise à jour",
    sections: [
      {
        title: "Utilisation du site",
        items: [
          "Microsoft Clarity enregistre les clics, le défilement, les pages vues et la relecture de session, ainsi que des données techniques comme le navigateur, l'appareil et la localisation approximative. Je m'en sers pour voir ce qui est confus ou cassé.",
          "Clarity dépose les cookies _clck (un an) et _clsk (un jour) pour reconnaître le même navigateur d'une page et d'une visite à l'autre. Microsoft dépose aussi ses propres identifiants sur clarity.ms, comme CLID et MUID, qui peuvent durer un peu plus d'un an. Ces données sont traitées par Microsoft.",
          "Ce que vous saisissez dans le formulaire de contact est masqué avant d'arriver à Clarity.",
          "Vercel, qui héberge le site, mesure les pages vues et la vitesse de chargement sans cookies.",
        ],
      },
      {
        title: "Quand vous envoyez un message",
        items: [
          "Votre nom, votre email et votre message arrivent dans ma boîte de réception via Resend, et je ne les utilise que pour répondre.",
          "Votre adresse IP peut être conservée peu de temps pour limiter les envois répétés.",
        ],
      },
      {
        title: "Ce qui reste dans votre navigateur",
        items: [
          "Votre thème et votre langue, pour retrouver le site comme vous l'avez laissé.",
          "Un cookie de session nommé booted, pour que l'animation d'ouverture ne s'affiche qu'une fois.",
        ],
      },
      {
        title: "Vos choix",
        items: [
          "Pour ne pas être enregistré, bloquez clarity.ms dans votre navigateur ou avec un bloqueur de contenu. Le site fonctionne de la même façon.",
          "Vous pouvez effacer les cookies et les préférences de votre navigateur à tout moment.",
          "Pour savoir ce que je détiens sur vous, ou demander sa suppression, écrivez-moi.",
        ],
      },
    ],
    links: "Politiques de confidentialité des services",
  },
}
