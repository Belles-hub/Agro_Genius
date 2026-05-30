// HEADER EFFECT

const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  if(window.scrollY > 40){
    header.style.background = 'rgba(6,26,3,.98)';
  } else {
    header.style.background = 'rgba(6,26,3,.9)';
  }
});

// ANIMAÇÃO DOS CARDS

const cards = document.querySelectorAll('.card');

cards.forEach((card, index) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';

  setTimeout(() => {
    card.style.transition = '.6s ease';
    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';
  }, 300 * index);
});