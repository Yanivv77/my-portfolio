window.SITE = {
  nome: "{{NOME}}",

  whatsapp: {
    numero: "{{WHATSAPP_COM_DDI}}", // digits only, e.g.: 5511999998888
    mensagem: "{{MENSAGEM_WHATSAPP}}",
  },

  contato: {
    email: "{{EMAIL_DESTINO}}",
    // Optional: Web3Forms key (https://web3forms.com). If empty, uses FormSubmit.
    web3formsChave: "",
    assunto: "New contact through the website {{NOME}}",
  },

  frames: {
    total: 160, // value printed by fatiar_frames.sh
    desktop: "assets/frames/desktop/f_{n}.webp",
    mobile: "assets/frames/mobile/f_{n}.webp",
  },
};
