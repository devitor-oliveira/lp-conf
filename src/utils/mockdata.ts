import type { Picture } from "vite-imagetools";
import type { HeroHighlight } from "@/components/Carrosel/HeroHighlights/HeroHighlights";
import { HERO_IMAGES, MENU_ITEM_IMAGES, MENU_ITEM_THUMBS } from "@/utils/mediaAssets";

export interface HeroFloatingPill {
  readonly id: string;
  readonly label: string;
  /** Coordenada normalizada (0..1) na caixa da imagem cutout para ancorar a curva SVG */
  readonly anchor: { readonly x: number; readonly y: number };
  /** Ângulo radial em graus (0° = direita, 90° = baixo, 180° = esquerda, -90° = topo) */
  readonly angleDeg: number;
  /** Fator opcional de afastamento além do raio efetivo da imagem (padrão: 1.0) */
  readonly radiusMultiplier?: number;
}

export interface Slide {
  readonly id: number;
  readonly number: string;
  readonly name: string;
  readonly eyebrow?: string;
  readonly title: string;
  readonly description: string;
  readonly highlights: readonly HeroHighlight[];
  readonly image: Picture;
  readonly alt?: string;
  readonly cutoutScale?: number;
  readonly cutoutOffsetX?: string;
  readonly cutoutOffsetY?: string;
  readonly cutoutShadowBottom?: string;
  readonly floatingPills?: readonly HeroFloatingPill[];
  readonly textColorToken?: string;
  readonly surfaceColorToken: string;
}

export const SLIDES: Slide[] = [
  {
    id: 1,
    number: "01",
    name: "Frutas Vermelhas",
    eyebrow: "Alta Confeitaria",
    title: "Confeitaria artesanal fresca todo dia.",
    description:
      "Sobremesas em camadas feitas à mão em pequenos lotes diários, combinando frutas frescas selecionadas, creme aveludado e pão de ló leve com dulçor na medida certa.",
    highlights: [
      { id: "01-hand", icon: "hand", label: "Feito à mão" },
      { id: "01-layers", icon: "layers", label: "Pequeno lote" },
      { id: "01-leaf", icon: "leaf", label: "Ingredientes selecionados" },
    ],
    image: HERO_IMAGES.frutasVermelhas,
    alt: "Sobremesa artesanal em pote de vidro em camadas com creme branco, geleia de frutas vermelhas, pão de ló, morangos e framboesas frescas",
    cutoutScale: 1.08,
    cutoutOffsetX: "-2%",
    cutoutOffsetY: "2%",
    cutoutShadowBottom: "-1%",
    floatingPills: [
      {
        id: "frutas-topo",
        label: "Morangos & framboesas",
        anchor: { x: 0.56, y: 0.24 },
        angleDeg: -50,
        radiusMultiplier: 1.08,
      },
      {
        id: "frutas-meio",
        label: "Creme & geleia artesanal",
        anchor: { x: 0.36, y: 0.54 },
        angleDeg: 174,
        radiusMultiplier: 1.04,
      },
      {
        id: "frutas-base",
        label: "Pão de ló artesanal",
        anchor: { x: 0.62, y: 0.78 },
        angleDeg: 48,
        radiusMultiplier: 1.12,
      },
    ],
    surfaceColorToken: "var(--color-surface-slide-1)",
    textColorToken: "var(--color-on-media)",
  },
  {
    id: 2,
    number: "02",
    name: "Banoffee Artesanal",
    eyebrow: "Edições Especiais",
    title: "Presentes que marcam o paladar.",
    description:
      "Camadas de doce de leite cremoso, banana caramelizada, chantilly fresco e base crocante preparadas para transformar gestos de carinho em memórias inesquecíveis.",
    highlights: [
      { id: "02-gift", icon: "gift", label: "Pronto para presentear" },
      { id: "02-package", icon: "package", label: "Embalagem cuidada" },
      { id: "02-sparkles", icon: "sparkles", label: "Para ocasiões especiais" },
    ],
    image: HERO_IMAGES.banoffee,
    alt: "Banoffee pie artesanal em pote de vidro com banana caramelizada, chantilly e folhas de hortelã",
    floatingPills: [
      {
        id: "banoffee-topo",
        label: "Chantilly & cacau",
        anchor: { x: 0.55, y: 0.26 },
        angleDeg: -48,
        radiusMultiplier: 1.08,
      },
      {
        id: "banoffee-meio",
        label: "Banana & doce de leite",
        anchor: { x: 0.38, y: 0.55 },
        angleDeg: 176,
        radiusMultiplier: 1.04,
      },
      {
        id: "banoffee-base",
        label: "Base crocante artesanal",
        anchor: { x: 0.62, y: 0.8 },
        angleDeg: 48,
        radiusMultiplier: 1.12,
      },
    ],
    surfaceColorToken: "var(--color-surface-slide-2)",
    textColorToken: "var(--color-on-media)",
  },
  {
    id: 3,
    number: "03",
    name: "Tiramisu de Pistache",
    eyebrow: "Grandes Celebrações",
    title: "Sua celebração merece alta confeitaria.",
    description:
      "Tiramisu autoral de pistache puro, ganache aveludada e raspas de cacau para levar a experiência artesanal do nosso ateliê a recepções e celebrações especiais.",
    highlights: [
      { id: "03-message", icon: "message", label: "Atendimento direto" },
      { id: "03-sliders", icon: "sliders", label: "Sabores à escolha" },
      { id: "03-store", icon: "store", label: "Feito no ateliê" },
    ],
    image: HERO_IMAGES.pistache,
    alt: "Tiramisu artesanal de pistache e chocolate em pote de vidro com laço de juta, raspas de chocolate e folhas de hortelã",
    cutoutScale: 1.04,
    cutoutOffsetX: "-2%",
    cutoutOffsetY: "-1%",
    cutoutShadowBottom: "-4%",
    floatingPills: [
      {
        id: "pistache-topo",
        label: "Raspas de cacau & hortelã",
        anchor: { x: 0.54, y: 0.24 },
        angleDeg: -50,
        radiusMultiplier: 1.08,
      },
      {
        id: "pistache-meio",
        label: "Creme de pistache puro",
        anchor: { x: 0.36, y: 0.54 },
        angleDeg: 174,
        radiusMultiplier: 1.04,
      },
      {
        id: "pistache-base",
        label: "Ganache & massa de cacau",
        anchor: { x: 0.62, y: 0.78 },
        angleDeg: 48,
        radiusMultiplier: 1.12,
      },
    ],
    surfaceColorToken: "var(--color-surface-slide-3)",
    textColorToken: "var(--color-on-media)",
  },
];

// --- Seção Cardápio & Coleções (#cardapio) ---

export interface MenuItem {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly features: readonly string[];
  readonly image: Picture;
  readonly thumbImage: Picture;
  readonly alt: string;
  readonly sensoryNotes: readonly string[];
  readonly priceDisplay: string;
  readonly portionsInfo: string;
  readonly targetServiceTier: "pedidos-whatsapp" | "presentes" | "encomendas";
  readonly whatsappPresetMessage: string;
}

export const MENU_ITEMS: readonly MenuItem[] = [
  {
    id: "pote-frutas-vermelhas",
    name: "Frutas Vermelhas no Pote",
    subtitle: "Pote autoral em camadas frescas",
    features: [
      "Morangos e framboesas frescas colhidas na estação",
      "Geleia artesanal reduzida lentamente sem conservantes",
      "Creme aveludado de baunilha natural em fava",
      "Pão de ló aerado de fermentação delicada",
      "Pote de vidro reutilizável de 220g pronto para servir",
    ],
    image: MENU_ITEM_IMAGES.poteFrutasVermelhas,
    thumbImage: MENU_ITEM_THUMBS.poteFrutasVermelhas,
    alt: "Pote de vidro artesanal com camadas de pão de ló, creme de baunilha, geleia e frutas vermelhas frescas sobre linho bege",
    sensoryNotes: ["Frutas Frescas", "Baunilha em Fava", "Dulçor Equilibrado"],
    priceDisplay: "R$ 34,00",
    portionsInfo: "Pote de vidro (220g)",
    targetServiceTier: "pedidos-whatsapp",
    whatsappPresetMessage:
      "Olá! Gostaria de pedir o pote autoral Frutas Vermelhas no Pote para pronta-entrega.",
  },
  {
    id: "pote-banoffee",
    name: "Banoffee Artesanal no Pote",
    subtitle: "Pote autoral de caramelo e banana",
    features: [
      "Doce de leite cozido em tacho com textura aveludada",
      "Bananas caramelizadas na hora com toque de baunilha",
      "Chantilly fresco batido com cacau polvilhado",
      "Base crocante de biscoito amanteigado artesanal",
      "Pote de vidro de 220g acompanhado de colher de madeira",
    ],
    image: MENU_ITEM_IMAGES.poteBanoffee,
    thumbImage: MENU_ITEM_THUMBS.poteBanoffee,
    alt: "Banoffee artesanal em pote de vidro com camadas de biscoito, doce de leite, banana e chantilly polvilhado com cacau",
    sensoryNotes: ["Doce de Leite", "Banana Caramelizada", "Base Crocante"],
    priceDisplay: "R$ 32,00",
    portionsInfo: "Pote de vidro (220g)",
    targetServiceTier: "pedidos-whatsapp",
    whatsappPresetMessage:
      "Olá! Gostaria de pedir o pote autoral Banoffee Artesanal no Pote para pronta-entrega.",
  },
  {
    id: "pote-tiramisu-pistache",
    name: "Tiramisu de Pistache no Pote",
    subtitle: "Pote autoral de pistache e cacau",
    features: [
      "Creme sedoso elaborado com pasta de pistache puro",
      "Ganache de chocolate 70% de origem agroecológica",
      "Camadas de biscuit de cacau levemente umedecidas",
      "Finalização com raspas de chocolate e pistache tostado",
      "Pote de vidro de 220g com laço de juta artesanal",
    ],
    image: MENU_ITEM_IMAGES.potePistache,
    thumbImage: MENU_ITEM_THUMBS.potePistache,
    alt: "Tiramisu artesanal de pistache e chocolate em pote de vidro com raspas de cacau e pistache sobre linho cru",
    sensoryNotes: ["Pistache Puro", "Ganache 70%", "Toque de Cacau"],
    priceDisplay: "R$ 38,00",
    portionsInfo: "Pote de vidro (220g)",
    targetServiceTier: "pedidos-whatsapp",
    whatsappPresetMessage:
      "Olá! Gostaria de pedir o pote autoral Tiramisu de Pistache no Pote para pronta-entrega.",
  },
  {
    id: "cacau-cereja-unit",
    name: "Cacau & Cereja Selvagem",
    subtitle: "Trufa artesanal monovarietal",
    features: [
      "Cacau 70% de origem agroecológica do sul da Bahia",
      "Ganache aveludada de textura cremosa e derretimento lento",
      "Redução pura de cerejas frescas da estação",
      "Cobertura em pó de cacau alcalino peneirado à mão",
      "Unidade de 45g com doçura equilibrada",
    ],
    image: MENU_ITEM_IMAGES.cacauCereja,
    thumbImage: MENU_ITEM_THUMBS.cacauCereja,
    alt: "Trufas artesanais de chocolate amargo 70% cacau polvilhadas com cacau fino e cerejas frescas sobre prato de cerâmica",
    sensoryNotes: ["Cacau 70%", "Frutas Vermelhas", "Doçura Reduzida"],
    priceDisplay: "R$ 12,00",
    portionsInfo: "Unidade (45g)",
    targetServiceTier: "pedidos-whatsapp",
    whatsappPresetMessage:
      "Olá! Gostaria de pedir unidades do doce Cacau & Cereja Selvagem.",
  },
  {
    id: "citrico-imperial-unit",
    name: "Cítrico Imperial",
    subtitle: "Pâte de fruits com flor de laranjeira",
    features: [
      "Pâte de fruits artesanal com suco de limão siciliano fresco",
      "Infusão aromática delicada de flor de laranjeira",
      "Toque especiado e quente de cumaru brasileiro",
      "Cristalização fina em açúcar orgânico peneirado",
      "Unidade de 45g com acabamento cítrico translúcido",
    ],
    image: MENU_ITEM_IMAGES.citricoImperial,
    thumbImage: MENU_ITEM_THUMBS.citricoImperial,
    alt: "Cubos translúcidos de pâte de fruits artesanal de limão siciliano com flores de laranjeira sobre prato de cerâmica",
    sensoryNotes: ["Limão Siciliano", "Flor de Laranjeira", "Cumaru"],
    priceDisplay: "R$ 12,00",
    portionsInfo: "Unidade (45g)",
    targetServiceTier: "pedidos-whatsapp",
    whatsappPresetMessage:
      "Olá! Gostaria de pedir unidades do doce Cítrico Imperial.",
  },
  {
    id: "pistache-silvestre-unit",
    name: "Pistache Silvestre",
    subtitle: "Bombom lapidado de pistache puro",
    features: [
      "Pistache selecionado torrado e moído na pedra",
      "Casca fina e crocante de chocolate branco artesanal",
      "Recheio cremoso de praliné verde intenso",
      "Realce sutil com cristais crocantes de flor de sal",
      "Bombom geométrico lapidado de 45g",
    ],
    image: MENU_ITEM_IMAGES.pistacheSilvestre,
    thumbImage: MENU_ITEM_THUMBS.pistacheSilvestre,
    alt: "Bombons lapidados de chocolate branco recheados com creme de pistache verde e flor de sal sobre pedra bege",
    sensoryNotes: ["Pistache Puro", "Flor de Sal", "Textura Crocante"],
    priceDisplay: "R$ 14,00",
    portionsInfo: "Unidade (45g)",
    targetServiceTier: "pedidos-whatsapp",
    whatsappPresetMessage:
      "Olá! Gostaria de pedir unidades do doce Pistache Silvestre.",
  },
  {
    id: "caixa-degustacao-8",
    name: "Caixa Degustação Atelier",
    subtitle: "A seleção completa dos sabores ícones",
    features: [
      "Seleção balanceada dos doces ícones da casa",
      "Inclusão de edições sazonais selecionadas do mês",
      "Caixa rígida premium em tom espresso com fecho magnético",
      "Acabamento presenteável com fita de gorgurão creme",
      "Cartão de notas sensoriais e conservação incluído",
    ],
    image: MENU_ITEM_IMAGES.caixaDegustacao8,
    thumbImage: MENU_ITEM_THUMBS.caixaDegustacao8,
    alt: "Caixa rígida marrom espresso aberta com 8 trufas e bombons artesanais sortidos e fita de gorgurão creme",
    sensoryNotes: ["Embalagem Rígida", "Fita de Gorgurão", "Seleção Mista"],
    priceDisplay: "R$ 96,00",
    portionsInfo: "Caixa com 8 unidades",
    targetServiceTier: "presentes",
    whatsappPresetMessage:
      "Olá! Gostaria de pedir a Caixa Degustação Atelier com 8 unidades.",
  },
  {
    id: "caixa-luxo-16",
    name: "Caixa Coleção Botânica",
    subtitle: "O presente definitivo para ocasiões especiais",
    features: [
      "Sortimento completo com 16 doces autorais em grade 4x4",
      "Caixa rígida em linho creme com lacre em cera dourada",
      "Finalização em fita de algodão natural artesanal",
      "Acompanha menu explicativo de origem e terroir",
      "Envio climatizado disponível para todo o Brasil",
    ],
    image: MENU_ITEM_IMAGES.caixaLuxo16,
    thumbImage: MENU_ITEM_THUMBS.caixaLuxo16,
    alt: "Caixa rígida de linho creme com 16 bombons finos autorais e tampa lacrada com cera dourada",
    sensoryNotes: ["Edição Especial", "Lacre em Cera", "Pronta para Presente"],
    priceDisplay: "R$ 180,00",
    portionsInfo: "Caixa com 16 unidades",
    targetServiceTier: "presentes",
    whatsappPresetMessage:
      "Olá! Gostaria de encomendar a Caixa Coleção Botânica com 16 unidades.",
  },
  {
    id: "lote-eventos-50",
    name: "Mesa de Degustação para Eventos",
    subtitle: "Lotes a partir de 30 a 200+ unidades",
    features: [
      "Lotes sob medida de 30 a 500+ unidades artesanais",
      "Curadoria personalizada para casamentos e eventos corporativos",
      "Degustação prévia agendada com a equipe do atelier",
      "Montagem em suportes de cerâmica e latão coordenados",
      "Logística climatizada com hora marcada no local",
    ],
    image: MENU_ITEM_IMAGES.loteEventos50,
    thumbImage: MENU_ITEM_THUMBS.loteEventos50,
    alt: "Mesa de degustação sofisticada com bandejas de cerâmica e latão repletas de doces finos artesanais",
    sensoryNotes: ["Degustação Prévia", "Sob Medida", "Lotes Numerados"],
    priceDisplay: "A partir de R$ 320,00",
    portionsInfo: "Lotes a partir de 30 unidades",
    targetServiceTier: "encomendas",
    whatsappPresetMessage:
      "Olá! Gostaria de solicitar um orçamento para encomenda de evento com lotes de doces.",
  },
] as const;

export interface MenuProcessStep {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

export const MENU_PROCESS_STEPS: readonly MenuProcessStep[] = [
  {
    number: "01",
    title: "Escolha a Ocasião",
    description:
      "Defina se o pedido é para grandes eventos, presentes especiais ou desejo imediato.",
  },
  {
    number: "02",
    title: "Alinhe os Detalhes",
    description:
      "Converse pelo WhatsApp ou envie seu pedido por e-mail com sabores e datas.",
  },
  {
    number: "03",
    title: "Receba com Frescor",
    description:
      "Produção artesanal em pequenos lotes no dia e entrega climatizada com hora marcada.",
  },
] as const;
