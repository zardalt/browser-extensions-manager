const data = getData();
console.log(data);
renderExtensions();

async function getData() {
  const request = new Request('data.json');
  const data = await fetch(request);
  return data.json()
}

function renderExtensions () {
  const ulElem = document.querySelector('.extensions > ul');
  data.then(d => {
    d.forEach(ex => {
      const list = c('li');
      list.classList.add(stripWhitespace(ex.name));
      const topDiv = c('div');
      topDiv.setAttribute('class', 'top');
      const extensionLogo = c('div');
      extensionLogo.setAttribute('class', 'extension-logo');
      const extensionImg = c('img');
      extensionImg.src = ex.logo;
      extensionImg.alt = ex.name + ' extension';
      extensionImg.ariaHidden = 'true';
      extensionLogo.appendChild(extensionImg);
      topDiv.append(extensionLogo);
      const extensionDesc = c('div');
      extensionDesc.setAttribute('class', 'extension-desc');
      const extenName = c('p');
      extenName.classList.add('exten-name');
      extenName.textContent = ex.name;
      const extenUse = c('p');
      extenUse.classList.add('exten-use');
      extenUse.textContent = ex.description;
      extensionDesc.append(extenName, extenUse);
      topDiv.append(extensionDesc);
      list.append(topDiv);

      const bottomDiv = c('div');
      bottomDiv.classList.add('bottom')
      const removeContainer = c('div');
      removeContainer.classList.add('remove-btn');
      const removeBtn = c('button');
      removeBtn.classList.add('remove')
      removeBtn.textContent = 'Remove';
      removeContainer.append(removeBtn);
      bottomDiv.append(removeContainer);
      const toggleContainer = c('div');
      toggleContainer.classList.add('toggle-active');
      const toggleBody =c('div');
      toggleBody.classList.add('toggle-body');
      toggleBody.setAttribute('data-name', ex.name)
      if (ex.isActive) toggleBody.classList.add('active');
      toggleBody.ariaPressed = 'true';
      toggleBody.ariaLabel = `Toggle between active and inactive for the ${ex.name} extension`;
      toggleBody.tabIndex = 1;
      const ball = c('div');
      ball.classList.add('ball');
      toggleBody.append(ball);
      toggleContainer.append(toggleBody);
      bottomDiv.append(toggleContainer);
      list.append(bottomDiv);

      ulElem.append(list);
    })
  })
}

class Events {
  filterBtns = document.querySelectorAll('.filters > button');
  hiddenElements = [[]];
  toggleExten = document.querySelectorAll('.toggle-body');
  removeBtns = document.querySelectorAll('.remove-btn > .remove');

  constructor() {
    this.filterBtnsEvent();
    this.toggleBtnsEvent();
    this.removeBtnEvent();
  }

  filterBtnsEvent () {
    this.filterBtns[0].addEventListener('click', () => {
      this.toggleFilter(0)
      this.hiddenElements[0].forEach(elem => {
        document.querySelector('.'+elem).style.display = "grid";
      })
    })

    this.filterBtns[1].addEventListener('click', () => {
      this.toggleFilter(1)
      data.then(ex => {
        const arr = [];
        ex.forEach(e => {
          if (!e.isActive) arr.push(stripWhitespace(e.name));
        })
        this.hiddenElements.push(arr);
        this.renderFilteredElements();
      })
    })

    this.filterBtns[2].addEventListener('click', () => {
      this.toggleFilter(2)
      data.then(ex => {
        const arr = [];
        ex.forEach(e => {
          if (e.isActive) arr.push(stripWhitespace(e.name));
        })
        this.hiddenElements.push(arr);
        this.renderFilteredElements();
      })
    })
  }

  renderFilteredElements() {
    this.hiddenElements[0].forEach(el => {
      document.querySelector('.'+el).style.display = "grid"
    })
    this.hiddenElements[1].forEach(el => {
      document.querySelector('.'+el).style.display = "none";
    })
    this.hiddenElements.splice(0, 1);
  }

  toggleFilter(index){
    this.filterBtns.forEach(btn => {
      btn.classList.remove('selected');
    })
    this.filterBtns[index].classList.add('selected');
  }

  toggleBtnsEvent () {
    this.toggleExten.forEach(ex => {
      ex.addEventListener('click', () => {
        this.findExtensionWithName(ex.dataset.name).then(r => {
          r[0].isActive = !r[0].isActive;

          const anim = this.animateBall(r[0].isActive, ex);
          anim.finished.then(() => {
            if (r[0].isActive) ex.classList.add('active') 
            else ex.classList.remove('active');
          })
        });
      })
    })
  }

  async findExtensionWithName(name) {
    let returnValue;
    await data.then(e => { 
      getExtension: for (let i = 0; i < e.length; i++) {
        let success = false;
        if (e[i].name === name) {
          success = true;
          returnValue =  [e[i], i];
        }
        if (success) break getExtension;
      }
    })
    return returnValue
  }

  animateBall(bool, elem) {
    const ball = elem.querySelector('.ball');
    Themes.animateToggleBody(bool, elem);
    if (bool) {
      const anim = ball.animate(
        [
          { transform: 'translate(0)'},
          { transform: 'translate(1.2em)' }
        ],
        {
          duration: 200,
          easing: 'ease-in-out'
        }
      )
      return anim
    } else {
      const anim = ball.animate(
        [
          { transform: 'translate(0)'},
          { transform: 'translate(-1.2em)' }
        ],
        {
          duration: 200,
          easing: 'ease-in-out'
        }
      )
      return anim
    }
  }

  removeBtnEvent() {
    this.removeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.parentElement.nextElementSibling.firstElementChild.dataset.name;
        data.then(d => {
          this.findExtensionWithName(name).then(i => {
            d.splice(i[1], 1);
            btn.parentElement.parentElement.parentElement.remove();
            this.hiddenElements.forEach(arr => {
              if (arr.includes(name)) arr.splice(arr.indexOf(name), 1);
            })
            this.filterBtns = document.querySelectorAll('.filters > button');
          });
        })
      })
    })
  }
}

class Themes {
  currentTheme = 'dark';
  switchThemeBtn = document.querySelector('.dark-light-mode button');
  switchThemeImage = this.switchThemeBtn.querySelector('img');

  constructor() {
    this.addSwitchThemeEvent();
  }

  colors = {
    neu900: 'hsl(227, 75%, 14%)',
    neu800: 'hsl(226, 25%, 17%)',
    neu700: 'hsl(225, 23%, 24%)',
    neu600: 'hsl(226, 11%, 37%)',
    neu300: 'hsl(0, 0%, 78%)',
    neu200: 'hsl(217, 61%, 90%)',
    neu100: 'hsl(0, 0%, 93%)',
    neu0: 'hsl(200, 60%, 99%)',

    red400: 'hsl(3, 86%, 64%)',
    red500: 'hsl(3, 71%, 56%)',
    red700: 'hsl(3, 77%, 44%)',

    gradLight: 'linear-gradient(180deg, #EBF2FC 0%, #EEF8F9 100%)',
    gradDark: 'linear-gradient(180deg, #040918 0%, #091540 100%)',

    moon: 'url(assets/images/icon-moon.svg)',
    sun: 'url(assets/images/icon-sun.svg)'
  }
  // [lightThemes, darkThemes]
  themes = {
    html: { color: [this.colors.neu800, this.colors.neu0] },
    body: { backgroundImage: [this.colors.gradLight, this.colors.gradDark] },
    header: { backgroundColor: [this.colors.neu0, this.colors.neu800] },
    '.dark-light-mode > button': { 
      backgroundColor: [this.colors.neu100, this.colors.neu700],
      backgroundImage: [this.colors.moon, this.colors.sun] 
    },
    '.filters > button': {
      backgroundColor: [this.colors.neu0, this.colors.neu700],
      color: [this.colors.neu800, this.colors.neu0],
      borderColor: [this.colors.neu600, this.colors.neu600]
    },
    '.filters > button.selected': {
      backgroundColor: [this.colors.red500, this.colors.red400],
      borderColor: [this.colors.red500, this.colors.red400],
      color: [this.colors.neu0, this.colors.neu800]
    },
    '.extensions > ul > li': {
      backgroundColor: [this.colors.neu0, this.colors.neu700],
      borderColor: [this.colors.neu200, this.colors.neu600]
    },
    '.exten-use': {
      color: [this.colors.neu600, this.colors.neu300]
    },
    '.remove': {
      borderColor: [this.colors.neu300, this.colors.neu600],
      color: [this.colors.neu800, this.colors.neu0]
    },
    '.toggle-body': {
      backgroundColor: [this.colors.neu300, this.colors.neu600]
    },
    '.toggle-body.active': {
      backgroundColor: [this.colors.red700, this.colors.red700]
    }
  }

  hoverThemes = {
    '.dark-light-mode > button': { backgroundColor: [this.colors.neu300, this.colors.neu600] },
    '.remove': {
      color: [this.colors.neu0, this.colors.neu800]
    }
  }

  addSwitchThemeEvent() {
    this.switchThemeBtn.addEventListener('click', () => {
      this.switchTheme();
      switch (this.currentTheme) {
        case 'dark': 
          this.currentTheme = 'light';
          break;
        case 'light': 
          this.currentTheme = 'dark';
      }
    })
  }

  switchTheme = () => {
    const index = this.currentTheme === 'dark' ? 0 : 1;

    for (let [k,v] of Object.entries(this.themes)) {
      const node = document.querySelectorAll(k);

      for (let [key, value] of Object.entries(v)) {
        node.forEach(elem => {
          elem.style[key] = value[index];
        })
      }
    }
    this.switchThemeBtn.dataset.colorBefore = this.themes['.toggle-body'].backgroundColor[index];
    this.switchThemeBtn.dataset.colorAfter = this.themes['.toggle-body.active'].backgroundColor[index];
  }

  static animateToggleBody = (bool, elem) => {
    const btn = document.querySelector('.dark-light-mode > button');
    const beforeColor = btn.dataset.colorBefore;
    const afterColor = btn.dataset.colorAfter;
    if (bool) {
      const anim = elem.animate(
        [
          { backgroundColor: beforeColor},
          { backgroundColor: afterColor }
        ],
        {
          duration: 200,
          easing: 'ease-in-out',
          fill: 'forwards'
        }
      )
      return anim
    } else {
      const anim = elem.animate(
        [
          { backgroundColor: afterColor},
          { backgroundColor: beforeColor }
        ],
        {
          duration: 200,
          easing: 'ease-in-out',
          fill: 'forwards'
        }
      )
      return anim
    }
  }
}

function c(type) { return document.createElement(type) };

function stripWhitespace(str) {
  return str.split(' ').join('');
}

data.then(() => new Events());
new Themes();