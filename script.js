/* Image previews and email drafting. */
const select = (selector, element = document) => element.querySelector(selector);
const selectAll = (selector, element = document) => [...element.querySelectorAll(selector)];
const dialog = select('#imageDialog');
const gallery = selectAll('[data-gallery]');
const viewerImage = select('#viewerImage');
const viewerPrev = select('#viewerPrev');
const viewerNext = select('#viewerNext');
let images = [];
let index = 0;
let origin;

function showImage() {
  const link = images[index];
  viewerImage.src = link.href;
  viewerImage.alt = select('img', link).alt;
  select('#viewerCaption').textContent = select('figcaption', link.closest('figure')).textContent;
  select('#viewerCount').textContent = (index + 1) + ' / ' + images.length;
  viewerPrev.disabled = index === 0;
  viewerNext.disabled = index === images.length - 1;
}
function step(delta) {
  if (index + delta < 0 || index + delta >= images.length) return;
  index += delta;
  showImage();
}
for (const link of gallery) {
  link.setAttribute('aria-label', 'View larger image: ' + select('img', link).alt);
  link.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    origin = link;
    images = gallery.filter(image => image.getClientRects().length > 0);
    index = images.indexOf(link);
    showImage();
    dialog.showModal();
    select('#viewerClose').focus();
    document.body.style.overflow = 'hidden';
  });
}
select('#viewerClose').addEventListener('click', () => dialog.close());
viewerPrev.addEventListener('click', () => step(-1));
viewerNext.addEventListener('click', () => step(1));
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  origin?.focus();
});

const form = select('#contactForm');
if (form) form.hidden = false;
form?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = encodeURIComponent(data.get('subject'));
  const body = encodeURIComponent('Name: ' + data.get('name') + '\nEmail: ' + data.get('email') + '\n\n' + data.get('message'));
  const address = select('#contact-email a').href;
  select('#formStatus').textContent = 'Your email application should open. Review the draft and send it manually.';
  window.location.href = address + '?subject=' + subject + '&body=' + body;
});
