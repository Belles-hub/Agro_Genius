// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');

    if (href === '#') return;

    e.preventDefault();

    document.querySelector(href)?.scrollIntoView({
      behavior: 'smooth'
    });
  });
});

// Header scroll effect
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
});

// Reveal animation
const observerOptions = {
  threshold: 0.15,
  rootMargin: '0px 0px -40px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Adiciona animação automaticamente
document.addEventListener('DOMContentLoaded', () => {

  const revealElements = document.querySelectorAll(
    '.hero-text, .hero-image, .section-title, .card, .whatsapp-box, .info-box'
  );

  revealElements.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });

});

// Botão de ativar alertas
const alertButton = document.getElementById('btn-alerta');

if (alertButton) {
  alertButton.addEventListener('click', () => {

    alert('Alertas ativados com sucesso no WhatsApp!');

  });
}

// Simulação de seleção de alertas
document.querySelectorAll('.alert-option').forEach(option => {

  option.addEventListener('click', () => {

    option.classList.toggle('selected');

  });

});