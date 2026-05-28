// HEADER SCROLL

const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
});


// REVEAL ANIMATION

const observerOptions = {
  threshold: 0.15
};

const observer = new IntersectionObserver((entries) => {

  entries.forEach(entry => {

    if(entry.isIntersecting){

      entry.target.classList.add('revealed');

      observer.unobserve(entry.target);

    }

  });

}, observerOptions);


document.querySelectorAll('.reveal').forEach(el => {
  observer.observe(el);
});


// SMOOTH SCROLL

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

  anchor.addEventListener('click', function(e){

    const href = this.getAttribute('href');

    if(href === '#') return;

    e.preventDefault();

    document.querySelector(href)?.scrollIntoView({
      behavior:'smooth'
    });

  });

});