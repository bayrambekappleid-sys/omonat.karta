// Local storage keys
const USERS_KEY = "omonat_users"
const CURRENT_USER_KEY = "omonat_current_user"
const DEPOSITS_KEY = "omonat_deposits"

// Get users from localStorage
function getUsers() {
  const users = localStorage.getItem(USERS_KEY)
  return users ? JSON.parse(users) : []
}

// Save users to localStorage
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Get current user
function getCurrentUser() {
  const user = localStorage.getItem(CURRENT_USER_KEY)
  return user ? JSON.parse(user) : null
}

// Save current user
function saveCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
}

// Get deposits
function getDeposits() {
  const deposits = localStorage.getItem(DEPOSITS_KEY)
  return deposits ? JSON.parse(deposits) : []
}

// Save deposits
function saveDeposits(deposits) {
  localStorage.setItem(DEPOSITS_KEY, JSON.stringify(deposits))
}

// Register function
function register() {
  console.log("[v0] Register function called")

  const ism = document.getElementById("ism").value.trim()
  const telefon = document.getElementById("telefon")?.value.trim() || ""
  const login = document.getElementById("login").value.trim()
  const parol = document.getElementById("parol").value
  const parol2 = document.getElementById("parol2")?.value

  // Validation
  if (!ism || !login || !parol) {
    alert("❌ Barcha majburiy maydonlarni to'ldiring!")
    return
  }

  if (ism.length < 3) {
    alert("❌ Ism kamida 3 ta belgidan iborat bo'lishi kerak!")
    return
  }

  if (login.length < 4) {
    alert("❌ Login kamida 4 ta belgidan iborat bo'lishi kerak!")
    return
  }

  if (telefon && !validatePhoneNumber(telefon)) {
    alert("❌ Telefon raqami noto'g'ri formatda!")
    return
  }

  if (parol2 && parol !== parol2) {
    alert("❌ Parollar mos kelmadi!")
    return
  }

  if (parol.length < 6) {
    alert("❌ Parol kamida 6 ta belgidan iborat bo'lishi kerak!")
    return
  }

  // Check password strength
  const hasNumber = /\d/.test(parol)
  const hasLetter = /[a-zA-Z]/.test(parol)

  if (!hasNumber || !hasLetter) {
    alert("⚠️ Parol kamida bitta harf va raqam bo'lishi kerak!")
    return
  }

  // Check if user already exists
  const users = getUsers()
  const existingUser = users.find((u) => u.login === login)

  if (existingUser) {
    alert("❌ Bu login band! Boshqa login tanlang.")
    return
  }

  const newUser = {
    id: Date.now(),
    ism,
    telefon,
    login,
    parol,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    totalDeposits: 0,
    activeDeposits: 0,
  }

  console.log("[v0] New user created:", { ...newUser, parol: "***" })

  users.push(newUser)
  saveUsers(users)
  saveCurrentUser(newUser)

  alert("✅ Muvaffaqiyatli ro'yxatdan o'tdingiz!")
  window.location.href = "dashboard.html"
}

// Login function
let loginAttempts = 0
const MAX_LOGIN_ATTEMPTS = 5

function login() {
  console.log("[v0] Login function called, attempts:", loginAttempts)

  const login = document.getElementById("login").value.trim()
  const parol = document.getElementById("parol").value

  if (!login || !parol) {
    alert("❌ Login va parolni kiriting!")
    return
  }

  if (loginAttempts >= MAX_LOGIN_ATTEMPTS) {
    alert("❌ Siz juda ko'p marta noto'g'ri login kiritdingiz. Iltimos, keyinroq urinib ko'ring.")
    return
  }

  const users = getUsers()
  const user = users.find((u) => u.login === login && u.parol === parol)

  if (user) {
    console.log("[v0] Login successful for user:", user.login)

    user.lastLogin = new Date().toISOString()
    const userIndex = users.findIndex((u) => u.id === user.id)
    users[userIndex] = user
    saveUsers(users)

    saveCurrentUser(user)
    loginAttempts = 0
    window.location.href = "dashboard.html"
  } else {
    loginAttempts++
    console.log("[v0] Login failed, attempts:", loginAttempts)
    alert(`❌ Login yoki parol noto'g'ri! (${MAX_LOGIN_ATTEMPTS - loginAttempts} ta urinish qoldi)`)
  }
}

// Logout function
function logout() {
  localStorage.removeItem(CURRENT_USER_KEY)
  window.location.href = "index.html"
}

// Check if user is logged in (for dashboard)
function checkAuth() {
  const currentUser = getCurrentUser()
  if (!currentUser) {
    window.location.href = "index.html"
    return null
  }
  return currentUser
}

// Initialize dashboard
function initDashboard() {
  console.log("[v0] Initializing dashboard")

  const user = checkAuth()
  if (!user) return

  // Display user name
  const userNameElement = document.getElementById("userName")
  if (userNameElement) {
    userNameElement.textContent = user.ism
  }

  updateUserStatistics(user)

  // Load user's deposits
  loadUserDeposits()
}

function updateUserStatistics(user) {
  console.log("[v0] Updating user statistics")

  const deposits = getDeposits()
  const userDeposits = deposits.filter((d) => d.userId === user.id)

  const totalAmount = userDeposits.reduce((sum, d) => sum + d.amount, 0)
  const activeDeposits = userDeposits.filter((d) => new Date(d.endDate) > new Date()).length

  // Update user object
  user.totalDeposits = totalAmount
  user.activeDeposits = activeDeposits

  const users = getUsers()
  const userIndex = users.findIndex((u) => u.id === user.id)
  if (userIndex !== -1) {
    users[userIndex] = user
    saveUsers(users)
    saveCurrentUser(user)
  }

  console.log("[v0] User stats:", { totalAmount, activeDeposits })
}

// Show add deposit modal
function showAddDepositModal() {
  const modal = document.getElementById("addDepositModal")
  modal.classList.add("active")
}

// Close add deposit modal
function closeAddDepositModal() {
  const modal = document.getElementById("addDepositModal")
  modal.classList.remove("active")

  // Clear form
  document.getElementById("bankSelect").value = ""
  document.getElementById("depositAmount").value = ""
  document.getElementById("depositTerm").value = ""
  document.getElementById("cardNumber").value = ""
}

// Add deposit
function addDeposit() {
  console.log("[v0] Add deposit function called")

  const user = getCurrentUser()
  if (!user) return

  const bank = document.getElementById("bankSelect").value
  const amount = document.getElementById("depositAmount").value
  const term = document.getElementById("depositTerm").value
  const cardNumber = document.getElementById("cardNumber").value

  if (!bank || !amount || !term || !cardNumber) {
    alert("❌ Barcha maydonlarni to'ldiring!")
    return
  }

  const numAmount = Number.parseFloat(amount)

  if (isNaN(numAmount) || numAmount <= 0) {
    alert("❌ Noto'g'ri summa!")
    return
  }

  const minimumAmounts = {
    uzum: 500000,
    sqb: 1000000,
    avo: 100000,
    agrobank: 500000,
    asakabank: 100000,
    nbu: 100000,
    aloqabank: 1000000,
    ofb: 1000000,
  }

  const minAmount = minimumAmounts[bank] || 100000

  if (numAmount < minAmount) {
    alert(`❌ Bu bank uchun minimal omonat summasi ${minAmount.toLocaleString("uz-UZ")} so'm!`)
    return
  }

  // Validate card number
  const cleanedCard = cardNumber.replace(/\s/g, "")
  if (cleanedCard.length < 16) {
    alert("❌ Karta raqami to'liq emas!")
    return
  }

  // Get bank details
  const bankDetails = {
    uzum: {
      name: "Uzum Bank",
      rate: 24,
      rateText: "24%",
      color: "linear-gradient(135deg, #8B5CF6, #6366F1)",
    },
    sqb: {
      name: "O'zsanoatqurilishbank",
      rate: 20.5,
      rateText: "20-21%",
      color: "linear-gradient(135deg, #3B82F6, #1D4ED8)",
    },
    avo: {
      name: "AVO bank",
      rate: 23.76,
      rateText: "22.52-25%",
      color: "linear-gradient(135deg, #FACC15, #EAB308)",
    },
    agrobank: {
      name: "Agrobank",
      rate: 21,
      rateText: "21%",
      color: "linear-gradient(135deg, #10b981, #059669)",
    },
    asakabank: {
      name: "Asakabank",
      rate: 17.5,
      rateText: "14-21%",
      color: "linear-gradient(135deg, #ef4444, #dc2626)",
    },
    nbu: {
      name: "O'zbekiston Milliy banki",
      rate: 16.5,
      rateText: "12-21%",
      color: "linear-gradient(135deg, #c2935e, #a87841)",
    },
    aloqabank: {
      name: "Aloqabank",
      rate: 18.5,
      rateText: "18-19%",
      color: "linear-gradient(135deg, #6366f1, #4f46e5)",
    },
    ofb: {
      name: "Orient Finans Bank",
      rate: 10,
      rateText: "10%",
      color: "linear-gradient(135deg, #0ea5e9, #0284c7)",
    },
  }

  const selectedBank = bankDetails[bank]

  const monthlyRate = selectedBank.rate / 100 / 12
  const expectedProfit = numAmount * monthlyRate * Number.parseInt(term)
  const totalAmount = numAmount + expectedProfit

  console.log("[v0] Deposit calculations:", {
    amount: numAmount,
    term,
    rate: selectedBank.rate,
    expectedProfit,
    totalAmount,
  })

  // Create deposit
  const newDeposit = {
    id: Date.now(),
    userId: user.id,
    bank: selectedBank.name,
    bankCode: bank,
    bankColor: selectedBank.color,
    rate: selectedBank.rateText,
    rateNumeric: selectedBank.rate,
    amount: numAmount,
    term: Number.parseInt(term),
    cardNumber: cardNumber,
    expectedProfit: expectedProfit,
    totalAmount: totalAmount,
    createdAt: new Date().toISOString(),
    endDate: new Date(Date.now() + Number.parseInt(term) * 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
  }

  console.log("[v0] New deposit created:", newDeposit)

  // Save deposit
  const deposits = getDeposits()
  deposits.push(newDeposit)
  saveDeposits(deposits)

  alert(
    "✅ Omonat muvaffaqiyatli ochildi!\n\n" +
      `💰 Omonat: ${numAmount.toLocaleString("uz-UZ")} so'm\n` +
      `📈 Kutilayotgan foyda: ${expectedProfit.toLocaleString("uz-UZ")} so'm\n` +
      `💵 Jami: ${totalAmount.toLocaleString("uz-UZ")} so'm`,
  )

  closeAddDepositModal()
  loadUserDeposits()
}

// Load user deposits
function loadUserDeposits() {
  console.log("[v0] Loading user deposits")

  const user = getCurrentUser()
  if (!user) return

  const deposits = getDeposits()
  const userDeposits = deposits.filter((d) => d.userId === user.id)

  console.log("[v0] Found deposits:", userDeposits.length)

  const container = document.getElementById("myDeposits")

  if (userDeposits.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📊</div>
        <p>Sizda hali omonat yo'q</p>
        <button onclick="showAddDepositModal()" class="btn-secondary">Omonat ochish</button>
      </div>
    `
    return
  }

  const totalInvested = userDeposits.reduce((sum, d) => sum + d.amount, 0)
  const totalProfit = userDeposits.reduce((sum, d) => sum + (d.expectedProfit || 0), 0)

  container.innerHTML =
    `
    <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 25px; border-radius: 12px; margin-bottom: 20px;">
      <h3 style="margin-bottom: 15px; font-size: 18px;">Umumiy statistika</h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
        <div>
          <div style="opacity: 0.8; font-size: 12px; margin-bottom: 5px;">Jami investitsiya</div>
          <div style="font-size: 24px; font-weight: 700;">${totalInvested.toLocaleString("uz-UZ")} so'm</div>
        </div>
        <div>
          <div style="opacity: 0.8; font-size: 12px; margin-bottom: 5px;">Kutilayotgan foyda</div>
          <div style="font-size: 24px; font-weight: 700;">+${totalProfit.toLocaleString("uz-UZ")} so'm</div>
        </div>
        <div>
          <div style="opacity: 0.8; font-size: 12px; margin-bottom: 5px;">Faol omonatlar</div>
          <div style="font-size: 24px; font-weight: 700;">${userDeposits.length}</div>
        </div>
      </div>
    </div>
  ` +
    userDeposits
      .map((deposit) => {
        const endDate = new Date(deposit.endDate)
        const now = new Date()
        const daysRemaining = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24))
        const formattedEndDate = endDate.toLocaleDateString("uz-UZ")
        const isExpired = daysRemaining < 0

        return `
        <div class="deposit-card" style="background: ${deposit.bankColor}; ${isExpired ? "opacity: 0.7;" : ""}">
          <div class="deposit-card-header">
            <div>
              <div class="deposit-bank">${deposit.bank}</div>
              <div style="font-size: 12px; margin-top: 5px; opacity: 0.9;">
                ${isExpired ? "⏰ Muddati tugagan" : `⏳ ${daysRemaining} kun qoldi`}
              </div>
            </div>
            <div class="deposit-rate">${deposit.rate}</div>
          </div>
          <div class="deposit-card-body">
            <div class="deposit-info-item">
              <div class="deposit-info-label">Boshlang'ich summa</div>
              <div class="deposit-info-value">${deposit.amount.toLocaleString("uz-UZ")} so'm</div>
            </div>
            <div class="deposit-info-item">
              <div class="deposit-info-label">Kutilayotgan foyda</div>
              <div class="deposit-info-value" style="color: #fbbf24;">+${(deposit.expectedProfit || 0).toLocaleString("uz-UZ")} so'm</div>
            </div>
            <div class="deposit-info-item">
              <div class="deposit-info-label">Jami summa</div>
              <div class="deposit-info-value" style="font-size: 18px;">${(deposit.totalAmount || deposit.amount).toLocaleString("uz-UZ")} so'm</div>
            </div>
            <div class="deposit-info-item">
              <div class="deposit-info-label">Muddat</div>
              <div class="deposit-info-value">${deposit.term} oy</div>
            </div>
            <div class="deposit-info-item">
              <div class="deposit-info-label">Karta</div>
              <div class="deposit-info-value">${deposit.cardNumber}</div>
            </div>
            <div class="deposit-info-item">
              <div class="deposit-info-label">Tugash sanasi</div>
              <div class="deposit-info-value">${formattedEndDate}</div>
            </div>
          </div>
          ${
            !isExpired
              ? `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.3);">
              <button onclick="deleteDeposit(${deposit.id})" style="background: rgba(239, 68, 68, 0.9); color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; width: 100%; transition: all 0.3s;">
                🗑️ O'chirish
              </button>
            </div>
          `
              : ""
          }
        </div>
      `
      })
      .join("")
}

function deleteDeposit(depositId) {
  console.log("[v0] Deleting deposit:", depositId)

  if (!confirm("Omonatni o'chirishni xohlaysizmi?")) {
    return
  }

  const deposits = getDeposits()
  const filteredDeposits = deposits.filter((d) => d.id !== depositId)

  saveDeposits(filteredDeposits)

  alert("✅ Omonat o'chirildi")
  loadUserDeposits()
}

function formatPhoneNumber(value) {
  // Remove all non-digits
  const cleaned = value.replace(/\D/g, "")

  // Format as +998 XX XXX XX XX
  if (cleaned.length <= 3) return cleaned
  if (cleaned.length <= 5) return `+${cleaned.slice(0, 3)} ${cleaned.slice(3)}`
  if (cleaned.length <= 8) return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5)}`
  if (cleaned.length <= 10)
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`
  return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10, 12)}`
}

function formatCardNumber(value) {
  // Remove all non-digits
  const cleaned = value.replace(/\D/g, "")

  // Format as XXXX XXXX XXXX XXXX
  const parts = []
  for (let i = 0; i < cleaned.length; i += 4) {
    parts.push(cleaned.slice(i, i + 4))
  }
  return parts.join(" ")
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

function validatePhoneNumber(phone) {
  const cleaned = phone.replace(/\D/g, "")
  return cleaned.length >= 12 // +998XXXXXXXXX
}

// Bank details data with 3-year rate history and detailed information
const bankDetailsData = {
  uzum: {
    name: "Uzum Bank",
    fullName: "Uzum Bank AKB",
    description: "Zamonaviy raqamli bank xizmatlarini taqdim etuvchi yetakchi bank",
    rateHistory: [
      { year: 2023, rate: 22, description: "Yillik o'rtacha stavka 22%" },
      { year: 2024, rate: 23, description: "Stavka 23%ga ko'tarildi" },
      { year: 2025, rate: 24, description: "Hozirgi stavka 24%" },
    ],
    features: [
      "Kunlik foiz hisoblash",
      "To'liq onlayn jarayon",
      "Minimal summa 500,000 so'm",
      "Muddat: 18 oy",
      "Depozitdan oldindan chiqish mumkin",
      "Mobil ilovada boshqarish",
    ],
    advantages: [
      "Yuqori foiz stavkasi",
      "Tez va qulay onlayn ochish",
      "Depozit summasi har qanday vaqt ko'rinadi",
      "Qo'shimcha to'lovlar yo'q",
    ],
    requirements: [
      "Yoshdan 18 dan yuqori",
      "O'zbekiston Respublikasi fuqarosi",
      "Passport ma'lumotlari",
      "Telefon raqami",
    ],
    contactInfo: {
      phone: "+998 71 202 00 00",
      email: "info@uzumbank.uz",
      website: "www.uzumbank.uz",
    },
  },
  sqb: {
    name: "O'zsanoatqurilishbank",
    fullName: "O'zsanoatqurilishbank ATB",
    description: "Sanoat va qurilish sohasida ixtisoslashgan yirik tijorat banki",
    rateHistory: [
      { year: 2023, rate: 19, description: "Yillik o'rtacha stavka 19%" },
      { year: 2024, rate: 20, description: "Stavka 20%ga oshirildi" },
      { year: 2025, rate: 21, description: "Hozirgi maksimal stavka 21%" },
    ],
    features: [
      "Konstruktor omonati",
      "Moslashuvchan shartlar",
      "Minimal summa 1,000,000 so'm",
      "Muddat: 24 oy",
      "Onlayn va offlаyn xizmat",
      "Stavka muddat va summaga qarab o'zgaradi",
    ],
    advantages: ["Uzоq muddatli omonat", "Barqaror bank", "Keng filiallar tarmog'i", "Yuqori ishonchlilik"],
    requirements: [
      "18 yoshdan katta",
      "Shaxsni tasdiqlovchi hujjat",
      "Telefon raqami va manzil",
      "Minimal summa 1 million so'm",
    ],
    contactInfo: {
      phone: "+998 71 244 47 70",
      email: "info@sqb.uz",
      website: "www.sqb.uz",
    },
  },
  avo: {
    name: "AVO bank",
    fullName: "AVO Bank ATB",
    description: "Innovatsion yondashuv va qulay xizmatlar bilan tanilgan zamonaviy bank",
    rateHistory: [
      { year: 2023, rate: 21, description: "O'rtacha stavka 21%" },
      { year: 2024, rate: 23, description: "Stavka 23%ga oshdi" },
      { year: 2025, rate: 25, description: "Hozirgi maksimal stavka 25%" },
    ],
    features: [
      "AVO omonati",
      "Qisqa muddatli omonat - 6 oy",
      "Minimal summa 100,000 so'm",
      "Onlayn ochish",
      "Tez to'lovlar",
      "Yuqori foiz stavkasi",
    ],
    advantages: [
      "Eng yuqori foiz stavkalaridan biri",
      "Past kirish chegarasi",
      "Qisqa muddat",
      "Mobil ilovada boshqarish",
    ],
    requirements: ["18 yoshdan yuqori", "Passport", "Telefon raqami", "Mobil ilova orqali ro'yxatdan o'tish"],
    contactInfo: {
      phone: "+998 78 150 00 00",
      email: "support@avobank.uz",
      website: "www.avobank.uz",
    },
  },
  agrobank: {
    name: "Agrobank",
    fullName: "O'zbekiston Agrosanoat банки",
    description: "Qishloq xo'jaligi va agrosanoat sohasiga ixtisoslashgan milliy bank",
    rateHistory: [
      { year: 2023, rate: 19, description: "Stavka 19%" },
      { year: 2024, rate: 20, description: "Stavka 20%ga ko'tarildi" },
      { year: 2025, rate: 21, description: "Hozirgi stavka 21%" },
    ],
    features: [
      "Progress omonati",
      "Muddat: 13 oy (1 yil 1 oy)",
      "Minimal summa 500,000 so'm",
      "Bank filiallarida xizmat",
      "Qulay to'lov shartlari",
      "Kafolatlangan daromad",
    ],
    advantages: ["Davlat kafolatli bank", "Barqaror foiz stavkasi", "Keng filiallar tarmog'i", "Professional xodimlar"],
    requirements: [
      "O'zbekiston fuqarosi",
      "18 yoshdan yuqori",
      "Passport yoki ID karta",
      "Bankda tashrif buyurish talab qilinadi",
    ],
    contactInfo: {
      phone: "+998 71 233 33 33",
      email: "info@agrobank.uz",
      website: "www.agrobank.uz",
    },
  },
  asakabank: {
    name: "Asakabank",
    fullName: "Asakabank ATB",
    description: "Keng qamrovli bank xizmatlari va mijozlarga yo'naltirilgan yondashuv",
    rateHistory: [
      { year: 2023, rate: 18, description: "O'rtacha stavka 18%" },
      { year: 2024, rate: 19.5, description: "Stavka 19.5%ga oshdi" },
      { year: 2025, rate: 21, description: "Maksimal stavka 21%ga yetdi" },
    ],
    features: [
      "Maksimal foyda omonati",
      "Moslashuvchan muddat: 1 oydan 2 yilgacha",
      "Minimal summa 100,000 so'm",
      "Onlayn va oflayn ochish",
      "Stavka muddat va summaga bog'liq",
      "Mobil bank orqali monitoring",
    ],
    advantages: ["Keng muddat tanlovi", "Past kirish chegarasi", "Onlayn boshqarish", "Ishonchli bank"],
    requirements: [
      "18 yoshdan yuqori fuqarolar",
      "Passport yoki ID karta",
      "Telefon raqami",
      "Onlayn yoki filialda murojaat",
    ],
    contactInfo: {
      phone: "+998 71 239 11 11",
      email: "info@asakabank.uz",
      website: "www.asakabank.uz",
    },
  },
  nbu: {
    name: "O'zbekiston Milliy banki",
    fullName: "O'zbekiston Milliy banki (NBU)",
    description: "O'zbekistonning eng yirik va ishonchli milliy banki",
    rateHistory: [
      { year: 2023, rate: 17, description: "Stavka 17%" },
      { year: 2024, rate: 19, description: "Stavka 19%ga oshirildi" },
      { year: 2025, rate: 21, description: "Hozirgi maksimal stavka 21%" },
    ],
    features: [
      "Hamma uchun omonati",
      "Muddat: 1 oydan 18 oygacha",
      "Minimal summa 100,000 so'm",
      "Bank va onlayn xizmat",
      "Barqaror foizlar",
      "Davlat kafolatli",
    ],
    advantages: ["Eng ishonchli bank", "Keng filiallar tarmog'i", "Davlat kafolati", "Professional xizmat"],
    requirements: ["O'zbekiston fuqarosi", "18 yoshdan yuqori", "Shaxsni tasdiqlovchi hujjat", "Manzil ma'lumotlari"],
    contactInfo: {
      phone: "+998 71 232 50 00",
      email: "info@nbu.uz",
      website: "www.nbu.uz",
    },
  },
  aloqabank: {
    name: "Aloqabank",
    fullName: "Aloqabank ATB",
    description: "Telekommunikatsiya sohasida tajribaga ega zamonaviy bank",
    rateHistory: [
      { year: 2023, rate: 17, description: "Stavka 17%" },
      { year: 2024, rate: 18, description: "Stavka 18%ga ko'tarildi" },
      { year: 2025, rate: 19, description: "Hozirgi maksimal stavka 19%" },
    ],
    features: [
      "Joziba plyus omonati",
      "Muddat: 3-6 oy",
      "Minimal summa 1,000,000 so'm",
      "Onlayn xizmat",
      "Qisqa muddatli yuqori foyda",
      "Tez to'lovlar",
    ],
    advantages: ["Qisqa muddatli omonat", "Onlayn boshqarish", "Yaxshi foiz stavkasi", "Tez pul olish"],
    requirements: ["18 yoshdan yuqori", "Passport", "Telefon raqami", "Minimal 1 million so'm"],
    contactInfo: {
      phone: "+998 71 202 11 11",
      email: "info@aloqabank.uz",
      website: "www.aloqabank.uz",
    },
  },
  ofb: {
    name: "Orient Finans Bank",
    fullName: "Orient Finans Bank ATB",
    description: "Innovatsion moliyaviy yechimlar va xalqaro standartlar",
    rateHistory: [
      { year: 2023, rate: 9, description: "Stavka 9%" },
      { year: 2024, rate: 9.5, description: "Stavka 9.5%ga oshdi" },
      { year: 2025, rate: 10, description: "Hozirgi stavka 10%" },
    ],
    features: [
      "OFB Light omonati",
      "Qisqa muddat - 1 oy",
      "Minimal summa 1,000,000 so'm",
      "Bank va onlayn xizmat",
      "Past stavka, yuqori ishonch",
      "Xalqaro standartlar",
    ],
    advantages: ["Juda qisqa muddat", "Xalqaro standartlar", "Ishonchli bank", "Bank va onlayn xizmat"],
    requirements: ["18 yoshdan yuqori", "Shaxsni tasdiqlovchi hujjat", "Telefon raqami", "Bank yoki onlayn murojaat"],
    contactInfo: {
      phone: "+998 71 205 15 15",
      email: "info@ofb.uz",
      website: "www.ofb.uz",
    },
  },
}

function showBankDetails(bankCode) {
  const modal = document.getElementById("bankDetailsModal")
  const title = document.getElementById("bankDetailsTitle")
  const content = document.getElementById("bankDetailsContent")

  const bank = bankDetailsData[bankCode]

  if (!bank) {
    alert("Bank ma'lumotlari topilmadi")
    return
  }

  title.textContent = bank.name

  content.innerHTML = `
    <div class="bank-detail-section">
      <h3 class="detail-section-title">${bank.fullName}</h3>
      <p class="detail-description">${bank.description}</p>
    </div>

    <div class="bank-detail-section">
      <h3 class="detail-section-title">📈 So'nggi 3 yil ichidagi foiz stavkalarining o'zgarishi</h3>
      <div class="rate-history">
        ${bank.rateHistory
          .map(
            (item) => `
          <div class="rate-history-item">
            <div class="rate-year">${item.year}</div>
            <div class="rate-bar-container">
              <div class="rate-bar" style="width: ${(item.rate / 25) * 100}%">
                <span class="rate-value">${item.rate}%</span>
              </div>
            </div>
            <div class="rate-desc">${item.description}</div>
          </div>
        `,
          )
          .join("")}
      </div>
    </div>

    <div class="bank-detail-section">
      <h3 class="detail-section-title">✨ Asosiy xususiyatlar</h3>
      <ul class="detail-list">
        ${bank.features.map((feature) => `<li>${feature}</li>`).join("")}
      </ul>
    </div>

    <div class="bank-detail-section">
      <h3 class="detail-section-title">👍 Afzalliklar</h3>
      <ul class="detail-list advantage-list">
        ${bank.advantages.map((advantage) => `<li>${advantage}</li>`).join("")}
      </ul>
    </div>

    <div class="bank-detail-section">
      <h3 class="detail-section-title">📋 Talablar</h3>
      <ul class="detail-list">
        ${bank.requirements.map((req) => `<li>${req}</li>`).join("")}
      </ul>
    </div>

    <div class="bank-detail-section">
      <h3 class="detail-section-title">📞 Aloqa ma'lumotlari</h3>
      <div class="contact-grid">
        <div class="contact-detail-item">
          <strong>Telefon:</strong> <a href="tel:${bank.contactInfo.phone.replace(/\s/g, "")}">${bank.contactInfo.phone}</a>
        </div>
        <div class="contact-detail-item">
          <strong>Email:</strong> <a href="mailto:${bank.contactInfo.email}">${bank.contactInfo.email}</a>
        </div>
        <div class="contact-detail-item">
          <strong>Veb-sayt:</strong> <a href="https://${bank.contactInfo.website}" target="_blank">${bank.contactInfo.website}</a>
        </div>
      </div>
    </div>
  `

  modal.classList.add("active")
}

function closeBankDetails() {
  const modal = document.getElementById("bankDetailsModal")
  modal.classList.remove("active")
}

if (document.getElementById("telefon")) {
  document.getElementById("telefon").addEventListener("input", (e) => {
    console.log("[v0] Phone input changed:", e.target.value)
    e.target.value = formatPhoneNumber(e.target.value)
  })
}

if (document.getElementById("cardNumber")) {
  document.getElementById("cardNumber").addEventListener("input", (e) => {
    console.log("[v0] Card input changed:", e.target.value)
    e.target.value = formatCardNumber(e.target.value)
  })
}

// Initialize on page load
if (window.location.pathname.includes("dashboard")) {
  document.addEventListener("DOMContentLoaded", initDashboard)
}

window.onclick = (event) => {
  const addModal = document.getElementById("addDepositModal")
  const detailsModal = document.getElementById("bankDetailsModal")

  if (event.target === addModal) {
    closeAddDepositModal()
  }

  if (event.target === detailsModal) {
    closeBankDetails()
  }
}
