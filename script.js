// BirlikPay - İşlevler ve Etkileşimler

// LocalStorage işlemleri
const StorageManager = {
    // Kullanıcı bilgileri
    setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    },

    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    removeUser() {
        localStorage.removeItem('user');
    },

    // Kampanyalar
    setCampaigns(campaigns) {
        localStorage.setItem('campaigns', JSON.stringify(campaigns));
    },

    getCampaigns() {
        const campaigns = localStorage.getItem('campaigns');
        return campaigns ? JSON.parse(campaigns) : [];
    },

    // Bağışlar
    setDonations(donations) {
        localStorage.setItem('donations', JSON.stringify(donations));
    },

    getDonations() {
        const donations = localStorage.getItem('donations');
        return donations ? JSON.parse(donations) : [];
    }
};

// Kimlik doğrulama işlemleri
const Auth = {
    login(email, password) {
        // Gerçek uygulamada backend'e istek gönderilir
        if (email && password) {
            const user = {
                id: Date.now(),
                email: email,
                name: 'Kullanıcı',
                isLoggedIn: true
            };
            StorageManager.setUser(user);
            return true;
        }
        return false;
    },

    register(name, email, password, confirmPassword) {
        if (password !== confirmPassword) {
            alert('Şifreler eşleşmiyor!');
            return false;
        }

        if (name && email && password) {
            const user = {
                id: Date.now(),
                name: name,
                email: email,
                isLoggedIn: true
            };
            StorageManager.setUser(user);
            return true;
        }
        return false;
    },

    logout() {
        StorageManager.removeUser();
        window.location.href = 'index.html';
    },

    isLoggedIn() {
        return StorageManager.getUser() !== null;
    }
};

// Kampanya işlemleri
const CampaignManager = {
    createCampaign(title, description, goal, deadline, category, image) {
        const campaigns = StorageManager.getCampaigns();
        const campaign = {
            id: Date.now(),
            title: title,
            description: description,
            goal: parseFloat(goal),
            collected: 0,
            deadline: deadline,
            category: category,
            image: image,
            creator: StorageManager.getUser()?.email,
            createdAt: new Date().toISOString(),
            status: 'aktif'
        };

        campaigns.push(campaign);
        StorageManager.setCampaigns(campaigns);
        return campaign;
    },

    getCampaigns() {
        return StorageManager.getCampaigns();
    },

    getCampaignById(id) {
        const campaigns = StorageManager.getCampaigns();
        return campaigns.find(c => c.id === id);
    },

    updateCampaignProgress(campaignId, amount) {
        const campaigns = StorageManager.getCampaigns();
        const campaign = campaigns.find(c => c.id === campaignId);
        
        if (campaign) {
            campaign.collected += amount;
            StorageManager.setCampaigns(campaigns);
            return campaign;
        }
        return null;
    },

    getProgress(campaignId) {
        const campaign = this.getCampaignById(campaignId);
        if (campaign) {
            return Math.round((campaign.collected / campaign.goal) * 100);
        }
        return 0;
    }
};

// Form yöneticisi
const FormManager = {
    handleLoginSubmit(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (Auth.login(email, password)) {
            alert('Giriş başarılı!');
            window.location.href = 'campaigns.html';
        } else {
            alert('Giriş başarısız! Lütfen kontrol edin.');
        }
    },

    handleRegisterSubmit(e) {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (Auth.register(name, email, password, confirmPassword)) {
            alert('Kayıt başarılı! Giriş yapabilirsiniz.');
            window.location.href = 'login.html';
        } else {
            alert('Kayıt başarısız!');
        }
    },

    handleCreateCampaignSubmit(e) {
        e.preventDefault();

        if (!Auth.isLoggedIn()) {
            alert('Kampanya oluşturmak için giriş yapmalısınız!');
            window.location.href = 'login.html';
            return;
        }

        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const goal = document.getElementById('goal').value;
        const deadline = document.getElementById('deadline').value;
        const category = document.getElementById('category').value;
        const image = document.getElementById('image').value;

        if (title && description && goal && deadline && category) {
            CampaignManager.createCampaign(title, description, goal, deadline, category, image);
            alert('Kampanya başarıyla oluşturuldu!');
            window.location.href = 'campaigns.html';
        } else {
            alert('Lütfen tüm alanları doldurun!');
        }
    }
};

// Kullanıcı arayüzü yöneticisi
const UIManager = {
    updateNavigation() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            if (Auth.isLoggedIn()) {
                logoutBtn.textContent = 'Çıkış Yap';
                logoutBtn.href = '#';
                logoutBtn.onclick = (e) => {
                    e.preventDefault();
                    Auth.logout();
                };
            } else {
                logoutBtn.textContent = 'Giriş Yap';
                logoutBtn.href = 'login.html';
            }
        }
    },

    loadCampaigns() {
        const grid = document.getElementById('campaignsGrid');
        if (!grid) return;

        const campaigns = CampaignManager.getCampaigns();

        if (campaigns.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Henüz kampanya yok.</p>';
            return;
        }

        grid.innerHTML = campaigns.map(campaign => `
            <div class="campaign-card">
                <img src="${campaign.image || 'images/banner.jpg'}" alt="${campaign.title}">
                <div class="campaign-info">
                    <h3>${campaign.title}</h3>
                    <p>${campaign.description}</p>
                    <div class="campaign-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${CampaignManager.getProgress(campaign.id)}%;"></div>
                        </div>
                        <p>${CampaignManager.getProgress(campaign.id)}% tamamlandı</p>
                    </div>
                    <button class="btn-secondary" onclick="CampaignManager.supportCampaign(${campaign.id})">Destekle</button>
                </div>
            </div>
        `).join('');
    },

    loadProfile() {
        const user = StorageManager.getUser();
        
        if (!user) {
            window.location.href = 'login.html';
            return;
        }

        const nameEl = document.getElementById('profileName');
        const emailEl = document.getElementById('profileEmail');

        if (nameEl) nameEl.textContent = user.name || 'Kullanıcı';
        if (emailEl) emailEl.textContent = user.email;
    }
};

// Sayfa yüklendiğinde çalıştır
document.addEventListener('DOMContentLoaded', () => {
    // Form submit işlemleri
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const createCampaignForm = document.getElementById('createCampaignForm');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => FormManager.handleLoginSubmit(e));
    }

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => FormManager.handleRegisterSubmit(e));
    }

    if (createCampaignForm) {
        createCampaignForm.addEventListener('submit', (e) => FormManager.handleCreateCampaignSubmit(e));
    }

    // Arayüz güncellemeleri
    UIManager.updateNavigation();
    UIManager.loadCampaigns();
    UIManager.loadProfile();

    // Arama işlevi
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const cards = document.querySelectorAll('.campaign-card');

            cards.forEach(card => {
                const title = card.querySelector('h3').textContent.toLowerCase();
                const description = card.querySelector('p').textContent.toLowerCase();

                if (title.includes(searchTerm) || description.includes(searchTerm)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }
});

// Kampanya desteği (ödeme)
CampaignManager.supportCampaign = function(campaignId) {
    if (!Auth.isLoggedIn()) {
        alert('Desteklemek için giriş yapmalısınız!');
        window.location.href = 'login.html';
        return;
    }

    const amount = prompt('Kaç ₺ desteklemek istiyorsunuz?');
    if (amount && !isNaN(amount) && amount > 0) {
        this.updateCampaignProgress(campaignId, parseFloat(amount));
        alert(`₺${amount} ile kampanayı desteklediniz!`);
        UIManager.loadCampaigns();
    } else if (amount !== null) {
        alert('Geçerli bir miktar girin!');
    }
};

// Utility fonksiyonları
function formatCurrency(amount) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY'
    }).format(amount);
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('tr-TR');
}