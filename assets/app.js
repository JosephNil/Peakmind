/* Tenter — page behaviour.
   Vanilla JS, no dependencies. Three jobs:
   1. dye swatches repaint the garment figure
   2. size buttons keep one pressed state and update the stock line
   3. the bag survives a move between the two pages */

(function () {
  'use strict';

  var STORAGE_KEY = 'tenter.bag.v1';
  var PRICE = 185;
  var CURRENCY = '\u20AC';

  /* ---------- small helpers ---------- */

  function euro(n) {
    return CURRENCY + n.toLocaleString('en-IE');
  }

  function readBag() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeBag(items) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      /* private mode or quota: the page still works, the bag just resets */
    }
  }

  /* ---------- 1. dye swatches ---------- */

  function setUpDyes() {
    var group = document.querySelector('[data-dye-group]');
    if (!group) return;

    var garment = document.querySelector('.garment');
    var nameOut = document.querySelector('[data-dye-name]');
    var dye = 'Indigo, six dips';
    var tone = 'dark';
    var chip = '#23365a';

    function paint() {
      if (garment) {
        garment.style.color = chip;
        garment.dataset.tone = tone;
        var title = garment.querySelector('title');
        if (title) title.textContent = 'The Ferry Jacket in ' + dye.toLowerCase();
      }
      if (nameOut) nameOut.textContent = dye;
    }

    group.addEventListener('click', function (event) {
      var button = event.target.closest('[data-dye]');
      if (!button) return;

      Array.prototype.forEach.call(group.querySelectorAll('[data-dye]'), function (el) {
        el.setAttribute('aria-pressed', String(el === button));
      });

      dye = button.dataset.dye;
      tone = button.dataset.tone;
      chip = button.dataset.chip;
      paint();
    });

    var current = group.querySelector('[aria-pressed="true"]');
    if (current) {
      dye = current.dataset.dye;
      tone = current.dataset.tone;
      chip = current.dataset.chip;
    }
    paint();
  }

  /* ---------- 2. sizes ---------- */

  function setUpSizes() {
    var sizeGroup = document.querySelector('.sizes');
    if (!sizeGroup) return;

    var note = document.querySelector('[data-stock-note]');
    var chosen = 'M';

    var current = sizeGroup.querySelector('[aria-pressed="true"]');
    if (current) chosen = current.dataset.size;

    sizeGroup.addEventListener('click', function (event) {
      var button = event.target.closest('[data-size]');
      if (!button || button.disabled) return;

      Array.prototype.forEach.call(sizeGroup.querySelectorAll('[data-size]'), function (el) {
        el.setAttribute('aria-pressed', String(el === button));
      });

      chosen = button.dataset.size;

      if (note) {
        note.textContent = chosen === 'L'
          ? 'Only a few left in L. Ships in two working days.'
          : 'Size ' + chosen + ' is in stock and ships in two working days.';
      }
    });

    /* the add button reads its size from here */
    sizeGroup.dataset.chosen = chosen;
    sizeGroup.addEventListener('click', function () {
      sizeGroup.dataset.chosen = chosen;
    });
  }

  /* ---------- 3. the bag ---------- */

  function setUpBag() {
    var panel = document.querySelector('[data-bag]');
    var items = readBag();

    var listOut = document.querySelector('[data-bag-list]');
    var countOuts = document.querySelectorAll('[data-bag-count]');
    var totalOut = document.querySelector('[data-bag-total]');
    var checkout = document.querySelector('[data-bag-checkout]');
    var status = document.querySelector('[data-bag-status]');
    var opener = document.querySelector('[data-bag-open]');
    var addButton = document.querySelector('[data-add-to-bag]');
    var feedback = document.querySelector('[data-feedback]');

    function total() {
      return items.reduce(function (sum, item) {
        return sum + item.price * item.qty;
      }, 0);
    }

    function count() {
      return items.reduce(function (sum, item) {
        return sum + item.qty;
      }, 0);
    }

    function announce(message) {
      if (status) status.textContent = message;
    }

    function render() {
      var n = count();
      Array.prototype.forEach.call(countOuts, function (el) {
        el.textContent = String(n);
      });

      if (!listOut) return;
      listOut.innerHTML = '';

      if (!items.length) {
        var empty = document.createElement('li');
        empty.className = 'bag__empty';
        empty.textContent = 'Nothing in the bag yet. The Ferry Jacket is a good place to start.';
        listOut.appendChild(empty);
      }

      items.forEach(function (item, index) {
        var li = document.createElement('li');
        li.className = 'bag__item';

        var chip = document.createElement('span');
        chip.className = 'bag__chip';
        chip.style.setProperty('--chip', item.chip);
        chip.style.background = item.chip;
        chip.setAttribute('aria-hidden', 'true');

        var body = document.createElement('div');
        var h3 = document.createElement('h3');
        h3.textContent = item.name;
        var meta = document.createElement('p');
        meta.textContent = item.dye + ' \u00B7 Size ' + item.size + ' \u00B7 ' + item.qty + '\u00D7';
        body.appendChild(h3);
        body.appendChild(meta);

        var remove = document.createElement('button');
        remove.className = 'bag__remove';
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.addEventListener('click', function () {
          items.splice(index, 1);
          writeBag(items);
          render();
          announce(item.name + ' removed from the bag. Bag now holds ' + count() + ' items.');
        });

        li.appendChild(chip);
        li.appendChild(body);
        li.appendChild(remove);
        listOut.appendChild(li);
      });

      if (totalOut) totalOut.textContent = euro(total());
      if (checkout) checkout.disabled = items.length === 0;
      writeBag(items);
    }

    /* open and close */
    function openBag() {
      if (!panel) return;
      panel.dataset.open = 'true';
      var closer = panel.querySelector('.bag__close');
      if (closer) closer.focus();
      document.addEventListener('keydown', onKey);
    }

    function closeBag() {
      if (!panel) return;
      panel.dataset.open = 'false';
      document.removeEventListener('keydown', onKey);
      if (opener) opener.focus();
    }

    function onKey(event) {
      if (event.key === 'Escape') closeBag();
    }

    if (opener) opener.addEventListener('click', openBag);
    Array.prototype.forEach.call(document.querySelectorAll('[data-bag-close]'), function (el) {
      el.addEventListener('click', closeBag);
    });

    /* add to bag */
    if (addButton) {
      addButton.addEventListener('click', function () {
        var dyeGroup = document.querySelector('[data-dye-group]');
        var pressedDye = dyeGroup ? dyeGroup.querySelector('[aria-pressed="true"]') : null;
        var sizeGroup = document.querySelector('.sizes');
        var chosenSize = sizeGroup ? sizeGroup.dataset.chosen || 'M' : 'M';

        var entry = {
          name: 'The Ferry Jacket',
          dye: pressedDye ? pressedDye.dataset.dye : 'Indigo, six dips',
          chip: pressedDye ? pressedDye.dataset.chip : '#23365a',
          size: chosenSize,
          price: PRICE,
          qty: 1
        };

        var match = items.filter(function (item) {
          return item.dye === entry.dye && item.size === entry.size;
        })[0];

        if (match) {
          match.qty += 1;
        } else {
          items.push(entry);
        }

        render();

        var message = 'Added: ' + entry.dye + ', size ' + entry.size + '.';
        if (feedback) feedback.textContent = message;
        announce(message + ' Bag now holds ' + count() + ' items.');
      });
    }

    render();
  }

  /* ---------- start ---------- */

  function start() {
    setUpDyes();
    setUpSizes();
    setUpBag();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
