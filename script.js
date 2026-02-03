// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Update active nav item
            document.querySelectorAll('.nav-menu a').forEach(link => {
                link.classList.remove('active');
            });
            this.classList.add('active');
        }
    });
});

// Update active nav item on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-menu a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
});

// Add fade-in animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all bio sections
document.addEventListener('DOMContentLoaded', () => {
    const bioSections = document.querySelectorAll('.bio-section, .info-card');
    bioSections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });

    // Düzenleme modu yönetimi
    let editMode = false;
    const editBtn = document.getElementById('editModeBtn');
    const editableElements = document.querySelectorAll('[data-editable="true"]');

    // Başlangıçta düzenleme modunu kapat
    editableElements.forEach(el => {
        el.contentEditable = 'false';
    });

    // LocalStorage'dan kaydedilmiş içerikleri yükle
    loadSavedContent();

    // Düzenleme modu butonu
    editBtn.addEventListener('click', () => {
        editMode = !editMode;
        
        if (editMode) {
            // Düzenleme modunu aç
            document.body.classList.add('edit-mode');
            editableElements.forEach(el => {
                el.contentEditable = 'true';
                el.classList.add('editing');
            });
            editBtn.textContent = '💾 Kaydet';
            editBtn.classList.add('save-mode');
            
            // Gelişmiş düzenleme panelini göster
            document.getElementById('advancedEditPanel').classList.add('active');
            
            // Drag & drop'u aktif et
            initDragAndDrop();
        } else {
            // Düzenleme modunu kapat ve kaydet
            document.body.classList.remove('edit-mode');
            editableElements.forEach(el => {
                el.contentEditable = 'false';
                el.classList.remove('editing');
            });
            editBtn.textContent = '✏️ Düzenle';
            editBtn.classList.remove('save-mode');
            
            // Gelişmiş düzenleme panelini gizle
            document.getElementById('advancedEditPanel').classList.remove('active');
            
            // İçeriği kaydet
            saveContent();
            
            // Başarı mesajı göster
            showNotification('Değişiklikler kaydedildi!');
        }
    });

    // İçeriği localStorage'a kaydet
    function saveContent() {
        const content = {};
        editableElements.forEach((el, index) => {
            const key = el.tagName + '_' + index;
            content[key] = el.innerHTML;
        });
        localStorage.setItem('pageContent', JSON.stringify(content));
    }

    // LocalStorage'dan içeriği yükle
    function loadSavedContent() {
        const saved = localStorage.getItem('pageContent');
        if (saved) {
            const content = JSON.parse(saved);
            editableElements.forEach((el, index) => {
                const key = el.tagName + '_' + index;
                if (content[key]) {
                    el.innerHTML = content[key];
                }
            });
        }
    }

    // Bildirim gösterme
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 2000);
    }

    // Gelişmiş Düzenleme Paneli
    const editPanel = document.getElementById('advancedEditPanel');
    const closePanelBtn = document.getElementById('closeEditPanel');
    
    closePanelBtn.addEventListener('click', () => {
        editPanel.classList.remove('active');
    });

    // Tab Navigation
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            btn.classList.add('active');
            document.getElementById(targetTab + 'Tab').classList.add('active');
        });
    });

    // Fotoğraf Yükleme
    const photoUpload = document.getElementById('photoUpload');
    const removePhotoBtn = document.getElementById('removePhoto');
    const photoPreview = document.getElementById('photoPreview');
    const heroBgImage = document.getElementById('heroBackgroundImage');
    
    // LocalStorage'dan fotoğrafı yükle
    loadPhoto();
    
    photoUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageUrl = event.target.result;
                heroBgImage.style.backgroundImage = `url(${imageUrl})`;
                document.querySelector('.hero').classList.add('has-bg-image');
                
                // Preview göster
                photoPreview.innerHTML = `<img src="${imageUrl}" alt="Preview">`;
                
                // LocalStorage'a kaydet
                localStorage.setItem('heroBackgroundImage', imageUrl);
                showNotification('Fotoğraf yüklendi!');
            };
            reader.readAsDataURL(file);
        }
    });
    
    removePhotoBtn.addEventListener('click', () => {
        heroBgImage.style.backgroundImage = '';
        document.querySelector('.hero').classList.remove('has-bg-image');
        photoPreview.innerHTML = '';
        localStorage.removeItem('heroBackgroundImage');
        photoUpload.value = '';
        showNotification('Fotoğraf kaldırıldı!');
    });
    
    function loadPhoto() {
        const savedImage = localStorage.getItem('heroBackgroundImage');
        if (savedImage) {
            heroBgImage.style.backgroundImage = `url(${savedImage})`;
            document.querySelector('.hero').classList.add('has-bg-image');
            photoPreview.innerHTML = `<img src="${savedImage}" alt="Preview">`;
        } else {
            // Mevcut foto.jpg dosyasını kontrol et
            const img = new Image();
            img.onload = function() {
                heroBgImage.style.backgroundImage = `url(images/foto.jpg)`;
                document.querySelector('.hero').classList.add('has-bg-image');
            };
            img.onerror = function() {
                // Fotoğraf yoksa hiçbir şey yapma
            };
            img.src = 'images/foto.jpg';
        }
    }

    // Hero görseli kırpma / boyut ayarları
    const heroSection = document.querySelector('.hero');
    const heroImageHeightInput = document.getElementById('heroImageHeight');
    const heroImageHeightValue = document.getElementById('heroImageHeightValue');
    const heroImageZoomInput = document.getElementById('heroImageZoom');
    const heroImageZoomValue = document.getElementById('heroImageZoomValue');
    const heroImagePositionInput = document.getElementById('heroImagePosition');
    const heroImagePositionValue = document.getElementById('heroImagePositionValue');

    const heroImageConfig = loadHeroImageConfig();
    applyHeroImageConfig();
    syncHeroImageControls();

    [heroImageHeightInput, heroImageZoomInput, heroImagePositionInput].forEach(input => {
        if (!input) return;
        input.addEventListener('input', () => {
            const height = parseInt(heroImageHeightInput.value, 10);
            const zoom = parseInt(heroImageZoomInput.value, 10);
            const position = parseInt(heroImagePositionInput.value, 10);

            heroImageConfig.height = height;
            heroImageConfig.zoom = zoom;
            heroImageConfig.position = position;

            if (heroImageHeightValue) heroImageHeightValue.textContent = `${height}px`;
            if (heroImageZoomValue) heroImageZoomValue.textContent = `${zoom}%`;
            if (heroImagePositionValue) heroImagePositionValue.textContent = `${position}%`;

            saveHeroImageConfig();
            applyHeroImageConfig();
        });
    });

    function loadHeroImageConfig() {
        const saved = localStorage.getItem('heroImageConfig');
        if (!saved) {
            return {
                height: 320,
                zoom: 120,
                position: 50
            };
        }
        try {
            const parsed = JSON.parse(saved);
            return {
                height: parsed.height || 320,
                zoom: parsed.zoom || 120,
                position: parsed.position !== undefined ? parsed.position : 50
            };
        } catch {
            return {
                height: 320,
                zoom: 120,
                position: 50
            };
        }
    }

    function saveHeroImageConfig() {
        localStorage.setItem('heroImageConfig', JSON.stringify(heroImageConfig));
    }

    function applyHeroImageConfig() {
        if (!heroBgImage || !heroSection) return;
        heroBgImage.style.height = heroImageConfig.height + 'px';
        heroBgImage.style.backgroundSize = `${heroImageConfig.zoom}% auto`;
        heroBgImage.style.backgroundPosition = `center ${heroImageConfig.position}%`;
    }

    function syncHeroImageControls() {
        if (!heroImageHeightInput || !heroImageZoomInput || !heroImagePositionInput) return;
        heroImageHeightInput.value = heroImageConfig.height;
        heroImageZoomInput.value = heroImageConfig.zoom;
        heroImagePositionInput.value = heroImageConfig.position;
        if (heroImageHeightValue) heroImageHeightValue.textContent = `${heroImageConfig.height}px`;
        if (heroImageZoomValue) heroImageZoomValue.textContent = `${heroImageConfig.zoom}%`;
        if (heroImagePositionValue) heroImagePositionValue.textContent = `${heroImageConfig.position}%`;
    }

    // Renk Ayarları
    const primaryColorInput = document.getElementById('primaryColor');
    const bgColorInput = document.getElementById('bgColor');
    const textColorInput = document.getElementById('textColor');
    const resetColorsBtn = document.getElementById('resetColors');
    
    // LocalStorage'dan renkleri yükle
    loadColors();
    
    primaryColorInput.addEventListener('input', (e) => {
        document.documentElement.style.setProperty('--primary-color', e.target.value);
        localStorage.setItem('primaryColor', e.target.value);
    });
    
    bgColorInput.addEventListener('input', (e) => {
        document.documentElement.style.setProperty('--bg-white', e.target.value);
        localStorage.setItem('bgColor', e.target.value);
    });
    
    textColorInput.addEventListener('input', (e) => {
        document.documentElement.style.setProperty('--text-dark', e.target.value);
        localStorage.setItem('textColor', e.target.value);
    });
    
    resetColorsBtn.addEventListener('click', () => {
        document.documentElement.style.setProperty('--primary-color', '#2563eb');
        document.documentElement.style.setProperty('--bg-white', '#ffffff');
        document.documentElement.style.setProperty('--text-dark', '#1e293b');
        document.documentElement.style.setProperty('--secondary-color', '#64748b');
        primaryColorInput.value = '#2563eb';
        bgColorInput.value = '#ffffff';
        textColorInput.value = '#1e293b';
        if (secondaryColorInput) {
            secondaryColorInput.value = '#64748b';
        }
        localStorage.removeItem('primaryColor');
        localStorage.removeItem('bgColor');
        localStorage.removeItem('textColor');
        localStorage.removeItem('secondaryColor');
        showNotification('Renkler sıfırlandı!');
    });
    
    function loadColors() {
        const savedPrimary = localStorage.getItem('primaryColor');
        const savedBg = localStorage.getItem('bgColor');
        const savedText = localStorage.getItem('textColor');
        
        if (savedPrimary) {
            document.documentElement.style.setProperty('--primary-color', savedPrimary);
            primaryColorInput.value = savedPrimary;
        }
        if (savedBg) {
            document.documentElement.style.setProperty('--bg-white', savedBg);
            bgColorInput.value = savedBg;
        }
        if (savedText) {
            document.documentElement.style.setProperty('--text-dark', savedText);
            textColorInput.value = savedText;
        }
    }

    // Drag & Drop
    function initDragAndDrop() {
        const cards = document.querySelectorAll('.info-card');
        const grid = document.getElementById('infoGrid');
        
        cards.forEach(card => {
            card.addEventListener('dragstart', handleDragStart);
            card.addEventListener('dragend', handleDragEnd);
            card.addEventListener('dragover', handleDragOver);
            card.addEventListener('drop', handleDrop);
            card.addEventListener('dragenter', handleDragEnter);
            card.addEventListener('dragleave', handleDragLeave);
        });
    }
    
    let draggedElement = null;
    
    function handleDragStart(e) {
        draggedElement = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
    }
    
    function handleDragEnd(e) {
        this.classList.remove('dragging');
        const cards = document.querySelectorAll('.info-card');
        cards.forEach(card => {
            card.classList.remove('drag-over');
        });
    }
    
    function handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    }
    
    function handleDragEnter(e) {
        if (this !== draggedElement) {
            this.classList.add('drag-over');
        }
    }
    
    function handleDragLeave(e) {
        this.classList.remove('drag-over');
    }
    
    function handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }
        
        if (draggedElement !== this) {
            const allCards = Array.from(document.querySelectorAll('.info-card'));
            const draggedIndex = allCards.indexOf(draggedElement);
            const targetIndex = allCards.indexOf(this);
            
            if (draggedIndex < targetIndex) {
                grid.insertBefore(draggedElement, this.nextSibling);
            } else {
                grid.insertBefore(draggedElement, this);
            }
            
            // Sıralamayı kaydet
            saveCardOrder();
        }
        
        this.classList.remove('drag-over');
        return false;
    }
    
    function saveCardOrder() {
        const cards = Array.from(document.querySelectorAll('.info-card'));
        const order = cards.map(card => card.getAttribute('data-card-id'));
        localStorage.setItem('cardOrder', JSON.stringify(order));
    }
    
    function loadCardOrder() {
        const savedOrder = localStorage.getItem('cardOrder');
        if (savedOrder) {
            const order = JSON.parse(savedOrder);
            const grid = document.getElementById('infoGrid');
            const cards = Array.from(document.querySelectorAll('.info-card'));
            
            order.forEach(cardId => {
                const card = cards.find(c => c.getAttribute('data-card-id') === cardId);
                if (card) {
                    grid.appendChild(card);
                }
            });
        }
    }
    
    // Sayfa yüklendiğinde kart sıralamasını yükle
    loadCardOrder();

    // Tipografi Ayarları
    const fontFamily = document.getElementById('fontFamily');
    const headingSize = document.getElementById('headingSize');
    const headingSizeValue = document.getElementById('headingSizeValue');
    const paragraphSize = document.getElementById('paragraphSize');
    const paragraphSizeValue = document.getElementById('paragraphSizeValue');
    const fontWeight = document.getElementById('fontWeight');
    const lineHeight = document.getElementById('lineHeight');
    const lineHeightValue = document.getElementById('lineHeightValue');

    loadTypography();
    
    fontFamily.addEventListener('change', (e) => {
        document.body.style.fontFamily = e.target.value;
        localStorage.setItem('fontFamily', e.target.value);
    });
    
    headingSize.addEventListener('input', (e) => {
        const value = e.target.value;
        headingSizeValue.textContent = value + 'rem';
        document.documentElement.style.setProperty('--heading-size', value + 'rem');
        localStorage.setItem('headingSize', value);
    });
    
    paragraphSize.addEventListener('input', (e) => {
        const value = e.target.value;
        paragraphSizeValue.textContent = value + 'rem';
        document.documentElement.style.setProperty('--paragraph-size', value + 'rem');
        localStorage.setItem('paragraphSize', value);
    });
    
    fontWeight.addEventListener('change', (e) => {
        document.body.style.fontWeight = e.target.value;
        localStorage.setItem('fontWeight', e.target.value);
    });
    
    lineHeight.addEventListener('input', (e) => {
        const value = e.target.value;
        lineHeightValue.textContent = value;
        document.body.style.lineHeight = value;
        localStorage.setItem('lineHeight', value);
    });

    function loadTypography() {
        const savedFontFamily = localStorage.getItem('fontFamily');
        const savedHeadingSize = localStorage.getItem('headingSize');
        const savedParagraphSize = localStorage.getItem('paragraphSize');
        const savedFontWeight = localStorage.getItem('fontWeight');
        const savedLineHeight = localStorage.getItem('lineHeight');
        
        if (savedFontFamily) {
            fontFamily.value = savedFontFamily;
            document.body.style.fontFamily = savedFontFamily;
        }
        if (savedHeadingSize) {
            headingSize.value = savedHeadingSize;
            headingSizeValue.textContent = savedHeadingSize + 'rem';
            document.documentElement.style.setProperty('--heading-size', savedHeadingSize + 'rem');
        }
        if (savedParagraphSize) {
            paragraphSize.value = savedParagraphSize;
            paragraphSizeValue.textContent = savedParagraphSize + 'rem';
            document.documentElement.style.setProperty('--paragraph-size', savedParagraphSize + 'rem');
        }
        if (savedFontWeight) {
            fontWeight.value = savedFontWeight;
            document.body.style.fontWeight = savedFontWeight;
        }
        if (savedLineHeight) {
            lineHeight.value = savedLineHeight;
            lineHeightValue.textContent = savedLineHeight;
            document.body.style.lineHeight = savedLineHeight;
        }
    }

    // Spacing Ayarları
    const sectionPadding = document.getElementById('sectionPadding');
    const sectionPaddingValue = document.getElementById('sectionPaddingValue');
    const cardGap = document.getElementById('cardGap');
    const cardGapValue = document.getElementById('cardGapValue');

    loadSpacing();
    
    sectionPadding.addEventListener('input', (e) => {
        const value = e.target.value;
        sectionPaddingValue.textContent = value + 'rem';
        document.documentElement.style.setProperty('--section-padding', value + 'rem');
        localStorage.setItem('sectionPadding', value);
        updateSectionPadding();
    });
    
    cardGap.addEventListener('input', (e) => {
        const value = e.target.value;
        cardGapValue.textContent = value + 'rem';
        document.documentElement.style.setProperty('--card-gap', value + 'rem');
        localStorage.setItem('cardGap', value);
        updateCardGap();
    });

    function updateSectionPadding() {
        const padding = localStorage.getItem('sectionPadding') || '5';
        document.querySelectorAll('section').forEach(section => {
            section.style.padding = padding + 'rem 0';
        });
    }

    function updateCardGap() {
        const gap = localStorage.getItem('cardGap') || '1.5';
        document.querySelectorAll('.info-grid').forEach(grid => {
            grid.style.gap = gap + 'rem';
        });
    }

    function loadSpacing() {
        const savedPadding = localStorage.getItem('sectionPadding');
        const savedGap = localStorage.getItem('cardGap');
        
        if (savedPadding) {
            sectionPadding.value = savedPadding;
            sectionPaddingValue.textContent = savedPadding + 'rem';
            updateSectionPadding();
        }
        if (savedGap) {
            cardGap.value = savedGap;
            cardGapValue.textContent = savedGap + 'rem';
            updateCardGap();
        }
    }

    // Border & Shadow
    const borderRadius = document.getElementById('borderRadius');
    const borderRadiusValue = document.getElementById('borderRadiusValue');
    const shadowIntensity = document.getElementById('shadowIntensity');

    loadBorderShadow();
    
    borderRadius.addEventListener('input', (e) => {
        const value = e.target.value;
        borderRadiusValue.textContent = value + 'px';
        document.documentElement.style.setProperty('--border-radius', value + 'px');
        localStorage.setItem('borderRadius', value);
        updateBorderRadius();
    });
    
    shadowIntensity.addEventListener('change', (e) => {
        localStorage.setItem('shadowIntensity', e.target.value);
        updateShadowIntensity(e.target.value);
    });

    function updateBorderRadius() {
        const radius = localStorage.getItem('borderRadius') || '12';
        document.querySelectorAll('.info-card, .bio-section').forEach(el => {
            el.style.borderRadius = radius + 'px';
        });
    }

    function updateShadowIntensity(intensity) {
        const shadows = {
            none: 'none',
            light: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            medium: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            heavy: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        };
        document.documentElement.style.setProperty('--shadow', shadows[intensity]);
        document.querySelectorAll('.info-card, .bio-section').forEach(el => {
            el.style.boxShadow = shadows[intensity];
        });
    }

    function loadBorderShadow() {
        const savedRadius = localStorage.getItem('borderRadius');
        const savedShadow = localStorage.getItem('shadowIntensity') || 'light';
        
        if (savedRadius) {
            borderRadius.value = savedRadius;
            borderRadiusValue.textContent = savedRadius + 'px';
            updateBorderRadius();
        }
        shadowIntensity.value = savedShadow;
        updateShadowIntensity(savedShadow);
    }

    // Hero Opacity
    const heroOpacity = document.getElementById('heroOpacity');
    const heroOpacityValue = document.getElementById('heroOpacityValue');
    
    const savedOpacity = localStorage.getItem('heroOpacity') || '80';
    heroOpacity.value = savedOpacity;
    heroOpacityValue.textContent = savedOpacity + '%';
    updateHeroOpacity(savedOpacity);
    
    heroOpacity.addEventListener('input', (e) => {
        const value = e.target.value;
        heroOpacityValue.textContent = value + '%';
        localStorage.setItem('heroOpacity', value);
        updateHeroOpacity(value);
    });

    function updateHeroOpacity(value) {
        const opacity = value / 100;
        const hero = document.querySelector('.hero');
        if (hero) {
            const bgImage = hero.querySelector('.hero-bg-image-container');
            if (bgImage && bgImage.style.backgroundImage) {
                hero.style.background = `linear-gradient(135deg, rgba(102, 126, 234, ${opacity * 0.8}) 0%, rgba(118, 75, 162, ${opacity * 0.8}) 100%)`;
            }
        }
    }

    // Bölüm Görünürlüğü
    const showHero = document.getElementById('showHero');
    const showBiography = document.getElementById('showBiography');
    const showProjects = document.getElementById('showProjects');
    const showContact = document.getElementById('showContact');

    loadSectionVisibility();
    
    showHero.addEventListener('change', (e) => {
        const heroSection = document.getElementById('anasayfa');
        heroSection.style.display = e.target.checked ? 'block' : 'none';
        localStorage.setItem('showHero', e.target.checked);
    });
    
    showBiography.addEventListener('change', (e) => {
        const bioSection = document.getElementById('biyografi');
        bioSection.style.display = e.target.checked ? 'block' : 'none';
        localStorage.setItem('showBiography', e.target.checked);
    });
    
    showContact.addEventListener('change', (e) => {
        const contactSection = document.getElementById('iletisim');
        contactSection.style.display = e.target.checked ? 'block' : 'none';
        localStorage.setItem('showContact', e.target.checked);
    });

    function loadSectionVisibility() {
        const savedHero = localStorage.getItem('showHero');
        const savedBio = localStorage.getItem('showBiography');
        const savedProjects = localStorage.getItem('showProjects');
        const savedContact = localStorage.getItem('showContact');
        
        if (savedHero !== null) {
            showHero.checked = savedHero === 'true';
            document.getElementById('anasayfa').style.display = savedHero === 'true' ? 'block' : 'none';
        }
        if (savedBio !== null) {
            showBiography.checked = savedBio === 'true';
            document.getElementById('biyografi').style.display = savedBio === 'true' ? 'block' : 'none';
        }
        if (savedProjects !== null && showProjects) {
            showProjects.checked = savedProjects === 'true';
            const projelerSection = document.getElementById('projeler');
            if (projelerSection) {
                projelerSection.style.display = savedProjects === 'true' ? 'block' : 'none';
            }
        }
        if (savedContact !== null) {
            showContact.checked = savedContact === 'true';
            document.getElementById('iletisim').style.display = savedContact === 'true' ? 'block' : 'none';
        }
    }

    // Bölüm Arka Planları
    const biographyBg = document.getElementById('biographyBg');
    const projectsBg = document.getElementById('projectsBg');
    const contactBg = document.getElementById('contactBg');

    loadSectionBackgrounds();
    
    biographyBg.addEventListener('input', (e) => {
        document.querySelector('.biography').style.backgroundColor = e.target.value;
        localStorage.setItem('biographyBg', e.target.value);
    });
    
    if (projectsBg) {
        projectsBg.addEventListener('input', (e) => {
            const section = document.querySelector('.projects');
            if (section) {
                section.style.backgroundColor = e.target.value;
            }
            localStorage.setItem('projectsBg', e.target.value);
        });
    }
    
    contactBg.addEventListener('input', (e) => {
        document.querySelector('.contact').style.backgroundColor = e.target.value;
        localStorage.setItem('contactBg', e.target.value);
    });

    function loadSectionBackgrounds() {
        const savedBioBg = localStorage.getItem('biographyBg');
        const savedProjectsBg = localStorage.getItem('projectsBg');
        const savedContactBg = localStorage.getItem('contactBg');
        
        if (savedBioBg) {
            biographyBg.value = savedBioBg;
            document.querySelector('.biography').style.backgroundColor = savedBioBg;
        }
        if (savedProjectsBg && projectsBg) {
            projectsBg.value = savedProjectsBg;
            const section = document.querySelector('.projects');
            if (section) {
                section.style.backgroundColor = savedProjectsBg;
            }
        }
        if (savedContactBg) {
            contactBg.value = savedContactBg;
            document.querySelector('.contact').style.backgroundColor = savedContactBg;
        }
    }

    // Menü Yönlendirme
    const navTargetHome = document.getElementById('navTargetHome');
    const navTargetBio = document.getElementById('navTargetBio');
    const navTargetProjects = document.getElementById('navTargetProjects');
    const navTargetContact = document.getElementById('navTargetContact');

    const navItems = document.querySelectorAll('.nav-menu a');

    loadNavTargets();
    applyNavTargets();

    [navTargetHome, navTargetBio, navTargetProjects, navTargetContact].forEach(select => {
        if (!select) return;
        select.addEventListener('change', () => {
            saveNavTargets();
            applyNavTargets();
        });
    });

    function saveNavTargets() {
        const targets = {
            home: navTargetHome ? navTargetHome.value : 'anasayfa',
            bio: navTargetBio ? navTargetBio.value : 'biyografi',
            projects: navTargetProjects ? navTargetProjects.value : 'projeler',
            contact: navTargetContact ? navTargetContact.value : 'iletisim'
        };
        localStorage.setItem('navTargets', JSON.stringify(targets));
    }

    function loadNavTargets() {
        const saved = localStorage.getItem('navTargets');
        if (!saved) return;
        try {
            const targets = JSON.parse(saved);
            if (navTargetHome && targets.home) navTargetHome.value = targets.home;
            if (navTargetBio && targets.bio) navTargetBio.value = targets.bio;
            if (navTargetProjects && targets.projects) navTargetProjects.value = targets.projects;
            if (navTargetContact && targets.contact) navTargetContact.value = targets.contact;
        } catch {
            // ignore
        }
    }

    function applyNavTargets() {
        if (!navItems || navItems.length < 4) return;
        const targets = {
            home: navTargetHome ? navTargetHome.value : 'anasayfa',
            bio: navTargetBio ? navTargetBio.value : 'biyografi',
            projects: navTargetProjects ? navTargetProjects.value : 'projeler',
            contact: navTargetContact ? navTargetContact.value : 'iletisim'
        };
        navItems[0].setAttribute('href', `#${targets.home}`);
        navItems[1].setAttribute('href', `#${targets.bio}`);
        navItems[2].setAttribute('href', `#${targets.projects}`);
        navItems[3].setAttribute('href', `#${targets.contact}`);
    }

    // Gizli düzenleme hotspot'u (3 kez tıklayınca aç/kapa)
    const editHotspot = document.getElementById('editHotspot');
    let secretClickCount = 0;
    let secretClickTimer = null;

    if (editHotspot && editBtn) {
        editHotspot.addEventListener('click', () => {
            secretClickCount++;

            if (secretClickTimer) {
                clearTimeout(secretClickTimer);
            }

            // 800ms içinde 3 tıklama bekleniyor
            secretClickTimer = setTimeout(() => {
                secretClickCount = 0;
            }, 800);

            if (secretClickCount >= 3) {
                secretClickCount = 0;
                clearTimeout(secretClickTimer);
                secretClickTimer = null;
                // Mevcut düzenleme butonunun click olayını tetikle
                editBtn.click();
            }
        });
    }

    // Animasyonlar
    const scrollAnimation = document.getElementById('scrollAnimation');
    const hoverEffect = document.getElementById('hoverEffect');
    const animationSpeed = document.getElementById('animationSpeed');

    loadAnimations();
    
    scrollAnimation.addEventListener('change', (e) => {
        localStorage.setItem('scrollAnimation', e.target.value);
        applyScrollAnimation(e.target.value);
    });
    
    hoverEffect.addEventListener('change', (e) => {
        localStorage.setItem('hoverEffect', e.target.value);
        applyHoverEffect(e.target.value);
    });
    
    animationSpeed.addEventListener('change', (e) => {
        localStorage.setItem('animationSpeed', e.target.value);
        applyAnimationSpeed(e.target.value);
    });

    function applyScrollAnimation(type) {
        document.body.classList.remove('anim-fade', 'anim-slide', 'anim-zoom');
        if (type !== 'none') {
            document.body.classList.add('anim-' + type);
        }
    }

    function applyHoverEffect(type) {
        document.body.classList.remove('hover-lift', 'hover-scale', 'hover-glow');
        if (type !== 'none') {
            document.body.classList.add('hover-' + type);
        }
    }

    function applyAnimationSpeed(speed) {
        const speeds = {
            slow: '0.6s',
            normal: '0.3s',
            fast: '0.15s'
        };
        document.documentElement.style.setProperty('--transition-speed', speeds[speed]);
    }

    function loadAnimations() {
        const savedScroll = localStorage.getItem('scrollAnimation') || 'none';
        const savedHover = localStorage.getItem('hoverEffect') || 'lift';
        const savedSpeed = localStorage.getItem('animationSpeed') || 'normal';
        
        scrollAnimation.value = savedScroll;
        hoverEffect.value = savedHover;
        animationSpeed.value = savedSpeed;
        
        applyScrollAnimation(savedScroll);
        applyHoverEffect(savedHover);
        applyAnimationSpeed(savedSpeed);
    }

    // Özel Efektler
    const enableGradient = document.getElementById('enableGradient');
    const enableGlassmorphism = document.getElementById('enableGlassmorphism');
    const enableParallax = document.getElementById('enableParallax');

    loadEffects();
    
    enableGradient.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('gradient-bg');
        } else {
            document.body.classList.remove('gradient-bg');
        }
        localStorage.setItem('enableGradient', e.target.checked);
    });
    
    enableGlassmorphism.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('glassmorphism');
        } else {
            document.body.classList.remove('glassmorphism');
        }
        localStorage.setItem('enableGlassmorphism', e.target.checked);
    });
    
    enableParallax.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('parallax');
        } else {
            document.body.classList.remove('parallax');
        }
        localStorage.setItem('enableParallax', e.target.checked);
    });

    function loadEffects() {
        const savedGradient = localStorage.getItem('enableGradient') === 'true';
        const savedGlass = localStorage.getItem('enableGlassmorphism') === 'true';
        const savedParallax = localStorage.getItem('enableParallax') === 'true';
        
        enableGradient.checked = savedGradient;
        enableGlassmorphism.checked = savedGlass;
        enableParallax.checked = savedParallax;
        
        if (savedGradient) document.body.classList.add('gradient-bg');
        if (savedGlass) document.body.classList.add('glassmorphism');
        if (savedParallax) document.body.classList.add('parallax');
    }

    // Sosyal Medya Linkleri
    const linkedinUrl = document.getElementById('linkedinUrl');
    const githubUrl = document.getElementById('githubUrl');
    const twitterUrl = document.getElementById('twitterUrl');
    const instagramUrl = document.getElementById('instagramUrl');
    const socialLinksContainer = document.getElementById('socialLinks');

    loadSocialLinks();
    renderSocialLinks();
    
    [linkedinUrl, githubUrl, twitterUrl, instagramUrl].forEach(input => {
        input.addEventListener('blur', () => {
            saveSocialLinks();
            renderSocialLinks();
        });
    });

    function saveSocialLinks() {
        const links = {
            linkedin: linkedinUrl.value,
            github: githubUrl.value,
            twitter: twitterUrl.value,
            instagram: instagramUrl.value
        };
        localStorage.setItem('socialLinks', JSON.stringify(links));
    }

    function loadSocialLinks() {
        const saved = localStorage.getItem('socialLinks');
        if (saved) {
            const links = JSON.parse(saved);
            linkedinUrl.value = links.linkedin || '';
            githubUrl.value = links.github || '';
            twitterUrl.value = links.twitter || '';
            instagramUrl.value = links.instagram || '';
        }
    }

    function renderSocialLinks() {
        const links = {
            linkedin: linkedinUrl.value,
            github: githubUrl.value,
            twitter: twitterUrl.value,
            instagram: instagramUrl.value
        };
        
        const icons = {
            linkedin: '💼',
            github: '💻',
            twitter: '🐦',
            instagram: '📷'
        };
        
        socialLinksContainer.innerHTML = '';
        
        Object.keys(links).forEach(key => {
            if (links[key]) {
                const link = document.createElement('a');
                link.href = links[key];
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.className = 'social-link';
                link.innerHTML = `${icons[key]} ${key.charAt(0).toUpperCase() + key.slice(1)}`;
                socialLinksContainer.appendChild(link);
            }
        });
    }

    // Secondary Color
    const secondaryColorInput = document.getElementById('secondaryColor');
    if (secondaryColorInput) {
        const savedSecondary = localStorage.getItem('secondaryColor');
        if (savedSecondary) {
            secondaryColorInput.value = savedSecondary;
            document.documentElement.style.setProperty('--secondary-color', savedSecondary);
        }
        
        secondaryColorInput.addEventListener('input', (e) => {
            document.documentElement.style.setProperty('--secondary-color', e.target.value);
            localStorage.setItem('secondaryColor', e.target.value);
        });
    }

    // Kart Görselleri
    const imageAreaSelect = document.getElementById('imageAreaSelect');
    const cardImageUpload = document.getElementById('cardImageUpload');
    const removeCardImageBtn = document.getElementById('removeCardImage');
    const imageHeightInput = document.getElementById('imageHeight');
    const imageHeightValue = document.getElementById('imageHeightValue');
    const imageZoomInput = document.getElementById('imageZoom');
    const imageZoomValue = document.getElementById('imageZoomValue');
    const imagePositionInput = document.getElementById('imagePosition');
    const imagePositionValue = document.getElementById('imagePositionValue');

    let imageSlots = loadImageSlots();
    applyAllImageSlots();
    syncImageControlsWithCurrentSlot();

    if (imageAreaSelect) {
        imageAreaSelect.addEventListener('change', () => {
            syncImageControlsWithCurrentSlot();
        });
    }

    if (cardImageUpload) {
        cardImageUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const imageUrl = event.target.result;
                const slotId = getCurrentImageSlotId();
                if (!slotId) return;

                if (!imageSlots[slotId]) {
                    imageSlots[slotId] = {};
                }
                imageSlots[slotId].src = imageUrl;
                // Varsayılan değerler
                imageSlots[slotId].height = imageSlots[slotId].height || parseInt(imageHeightInput?.value || '180', 10);
                imageSlots[slotId].zoom = imageSlots[slotId].zoom || parseInt(imageZoomInput?.value || '100', 10);
                imageSlots[slotId].position = imageSlots[slotId].position || parseInt(imagePositionInput?.value || '50', 10);

                saveImageSlots();
                applyImageSlot(slotId);
                showNotification('Kart görseli güncellendi!');
            };
            reader.readAsDataURL(file);
        });
    }

    if (removeCardImageBtn) {
        removeCardImageBtn.addEventListener('click', () => {
            const slotId = getCurrentImageSlotId();
            if (!slotId) return;

            const el = document.querySelector(`.card-image[data-image-slot="${slotId}"]`);
            if (el) {
                el.style.backgroundImage = '';
            }

            delete imageSlots[slotId];
            saveImageSlots();
            showNotification('Bu karttaki görsel kaldırıldı!');
        });
    }

    [imageHeightInput, imageZoomInput, imagePositionInput].forEach(input => {
        if (!input) return;
        input.addEventListener('input', () => {
            const slotId = getCurrentImageSlotId();
            if (!slotId) return;

            if (!imageSlots[slotId]) {
                imageSlots[slotId] = {};
            }

            const height = parseInt(imageHeightInput.value, 10);
            const zoom = parseInt(imageZoomInput.value, 10);
            const position = parseInt(imagePositionInput.value, 10);

            imageSlots[slotId].height = height;
            imageSlots[slotId].zoom = zoom;
            imageSlots[slotId].position = position;

            imageHeightValue.textContent = `${height}px`;
            imageZoomValue.textContent = `${zoom}%`;
            imagePositionValue.textContent = `${position}%`;

            saveImageSlots();
            applyImageSlot(slotId);
        });
    });

    function getCurrentImageSlotId() {
        return imageAreaSelect ? imageAreaSelect.value : null;
    }

    function loadImageSlots() {
        const saved = localStorage.getItem('imageSlots');
        if (!saved) return {};
        try {
            const parsed = JSON.parse(saved);
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch {
            return {};
        }
    }

    function saveImageSlots() {
        localStorage.setItem('imageSlots', JSON.stringify(imageSlots));
    }

    function applyImageSlot(slotId) {
        const config = imageSlots[slotId];
        if (!config) return;
        const el = document.querySelector(`.card-image[data-image-slot="${slotId}"]`);
        if (!el) return;

        if (config.src) {
            el.style.backgroundImage = `url(${config.src})`;
        }
        if (config.height) {
            el.style.height = `${config.height}px`;
        }
        if (config.zoom) {
            el.style.backgroundSize = `${config.zoom}% auto`;
        }
        if (config.position !== undefined) {
            el.style.backgroundPosition = `center ${config.position}%`;
        }
    }

    function applyAllImageSlots() {
        Object.keys(imageSlots).forEach(slotId => {
            applyImageSlot(slotId);
        });
    }

    function syncImageControlsWithCurrentSlot() {
        if (!imageAreaSelect || !imageHeightInput || !imageZoomInput || !imagePositionInput) return;
        const slotId = getCurrentImageSlotId();
        const config = imageSlots[slotId] || {};

        const height = config.height || 180;
        const zoom = config.zoom || 100;
        const position = config.position !== undefined ? config.position : 50;

        imageHeightInput.value = height;
        imageZoomInput.value = zoom;
        imagePositionInput.value = position;

        if (imageHeightValue) imageHeightValue.textContent = `${height}px`;
        if (imageZoomValue) imageZoomValue.textContent = `${zoom}%`;
        if (imagePositionValue) imagePositionValue.textContent = `${position}%`;
    }
});

