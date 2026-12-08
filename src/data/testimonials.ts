export type TestimonialMedia =
  | { type: 'video'; youtubeId: string }
  | { type: 'image'; alt: string; src?: string; layout?: 'media' | 'card' }
  | { type: 'text'; logoSrc?: string; logoAlt?: string };

export interface Testimonial {
  id: string;
  name: string;
  business: string;
  quote: string;
  result: string;
  extra?: string;
  media: TestimonialMedia;
  stagger?: 'up' | 'down';
}

export const testimonials: Testimonial[] = [
  {
    id: 'jprado-fitness',
    name: 'Jprado Fitness',
    business: 'Loja de roupas fitness',
    quote:
      'Aumento considerado de tráfego no site e vendas na loja fisica em Londrina',
    result:
      'R$ 11.408,58 em vendas em agosto de 2022, com ROAS de 6,61, e mais movimento na loja física em Londrina.',
    extra:
      'No mês de agosto de 2022, conseguimos um total em vendas de R$11.408,58 com um Roas 6,61',
    media: {
      type: 'image',
      alt: 'Foto do post da Jprado Fitness',
      src: '/jprado-fitness.webp',
    },
    stagger: 'down',
  },
  {
    id: 'glenda-barros',
    name: 'Glenda Barros',
    business: 'Curso de Pudim',
    quote:
      'Valor investido no primeiro lançamento R$2258, retorno R$14.328',
    result:
      'No primeiro lançamento, R$ 2.258 investidos retornaram R$ 14.328.',
    media: { type: 'video', youtubeId: 'ezf8ERVWyq8' },
    stagger: 'up',
  },
  {
    id: 'dra-jessyca-martins',
    name: 'Dra. Jessyca Martins',
    business: 'Clínica de estética avançada',
    quote:
      'Faturamento constante mensal da clinica entre 80K a 100K em serviços de estética avançada',
    result:
      'Faturamento mensal da clínica entre R$ 80 mil e R$ 100 mil em estética avançada no primeiro trimestre de 2023.',
    media: {
      type: 'image',
      alt: 'Foto da Dra. Jessyca Martins',
      src: '/4U3TWVuWsQB89Z.webp',
    },
    stagger: 'down',
  },
  {
    id: 'dra-karen-geraldina',
    name: 'Dra Karen Geraldina',
    business: 'Clínica odontológica',
    quote:
      'Faturamento da clinica de serviços odontonosológicos e estéticos triplicado após o tráfego pago',
    result:
      'O faturamento dos serviços odontológicos e estéticos triplicou depois do tráfego pago.',
    media: { type: 'video', youtubeId: '8oU8QOeZDjc' },
    stagger: 'up',
  },
  {
    id: 'valessa-store',
    name: 'Valessa Store',
    business: 'Loja de celulares',
    quote: 'Aumento de 30% no faturamento em 6 meses',
    result: 'Aumento de 30% no faturamento da loja em 6 meses.',
    media: { type: 'video', youtubeId: '7-IUTG5p3b8' },
    stagger: 'down',
  },
  {
    id: 'soeducador',
    name: 'Sóeducador',
    business: 'Plataforma de cursos online',
    quote:
      'Expansão de novos canais de aquisição, faturamento mais de 6 dígitos todos os meses',
    result:
      'Novos canais de aquisição e faturamento acima de seis dígitos todos os meses.',
    media: {
      type: 'text',
      logoSrc: '/7jZcz8QM91hqYd.webp',
      logoAlt: 'Logo Sóeducador',
    },
    stagger: 'up',
  },
];
