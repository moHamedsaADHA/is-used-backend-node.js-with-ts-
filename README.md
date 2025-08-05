# منصة Is-Used Marketplace API

## نظرة عامة على النظام

منصة Is-Used هي API شاملة لتطبيق سوق البضائع المستعملة، مبنية باستخدام Node.js، Express.js، TypeScript، وMongoDB. تسمح المنصة للمستخدمين ببيع وشراء المنتجات المستعملة مع نظام إدارة متكامل للمستخدمين والمنتجات والتصنيفات.

## المميزات الرئيسية

- 🔐 نظام مصادقة وتفويض متكامل (JWT)
- 👥 إدارة المستخدمين مع أدوار مختلفة (بائع، مشتري، كليهما)
- 📦 إدارة المنتجات مع حالات مختلفة (متاح، محجوز، مباع)
- 🏷️ نظام تصنيفات شامل مع إحصائيات
- 📧 خدمة إرسال الإيميلات (Brevo SMTP)
- 🔍 بحث متقدم وفلترة للمنتجات
- 📊 نظام تقييمات وإحصائيات
- 🗄️ قاعدة بيانات MongoDB مع Mongoose ODM

## التقنيات المستخدمة

| التقنية | الوصف |
|---------|--------|
| Node.js | بيئة التشغيل |
| Express.js v4.21.2 | إطار العمل الخلفي |
| TypeScript | لغة البرمجة |
| MongoDB Atlas | قاعدة البيانات |
| Mongoose v8.17.0 | ODM لـ MongoDB |
| JWT | نظام التوكن |
| bcryptjs | تشفير كلمات المرور |
| Brevo SMTP | خدمة الإيميل |
| Helmet | الحماية |
| CORS | دعم الطلبات المتقاطعة |

## هيكل المشروع

```
src/
├── config/          # إعدادات قاعدة البيانات
├── controllers/     # منطق العمل الرئيسي
├── middleware/      # وسطاء المصادقة والتفويض
├── models/          # نماذج قاعدة البيانات
├── routes/          # تعريف المسارات
├── types/           # تعريفات TypeScript
└── utils/           # أدوات مساعدة (خدمة الإيميل)
```

## إعداد المشروع

### 1. متطلبات التشغيل
- Node.js (v16 أو أحدث)
- MongoDB Atlas أو MongoDB محلي
- حساب Brevo للإيميلات

### 2. تثبيت المشروع
```bash
# نسخ المشروع
git clone [repository-url]
cd is-used

# تثبيت التبعيات
npm install

# إنشاء ملف البيئة
cp .env.example .env
```

### 3. إعداد متغيرات البيئة (.env)
```env
# قاعدة البيانات
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/is-used-marketplace

# JWT
JWT_SECRET=your_super_secure_jwt_secret_key_here
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your_refresh_token_secret_here
JWT_REFRESH_EXPIRES_IN=7d

# الخادم
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# إعدادات البريد الإلكتروني (Brevo)
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587
EMAIL_USER=your_brevo_email@example.com
EMAIL_PASS=your_brevo_smtp_key
EMAIL_FROM=noreply@is-used-marketplace.com
```

### 4. تشغيل المشروع
```bash
# التطوير
npm run dev

# الإنتاج
npm run build
npm start
```

---

# دليل الـ API Endpoints

## إجمالي عدد الـ Endpoints: 25 endpoint

### 1. المصادقة والتفويض (Authentication) - 7 endpoints

#### 1.1 تسجيل مستخدم جديد
```http
POST /api/auth/register
```
**الوصف:** تسجيل حساب جديد للمستخدم  
**المصادقة:** غير مطلوبة  
**البيانات المطلوبة:**
```json
{
  "name": "أحمد محمد",
  "email": "ahmed@example.com",
  "password": "password123",
  "role": "both",
  "phone": "0501234567",
  "address": "الرياض، المملكة العربية السعودية"
}
```
**الاستجابة:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { /* بيانات المستخدم */ },
    "token": "jwt_token_here"
  }
}
```

#### 1.2 تسجيل الدخول
```http
POST /api/auth/login
```
**الوصف:** تسجيل دخول مستخدم موجود  
**المصادقة:** غير مطلوبة  
**البيانات المطلوبة:**
```json
{
  "email": "ahmed@example.com",
  "password": "password123"
}
```

#### 1.3 تسجيل الخروج
```http
POST /api/auth/logout
```
**الوصف:** تسجيل خروج المستخدم وإبطال التوكن  
**المصادقة:** مطلوبة  

#### 1.4 الحصول على بيانات المستخدم الحالي
```http
GET /api/auth/me
```
**الوصف:** جلب بيانات المستخدم المسجل حالياً  
**المصادقة:** مطلوبة  

#### 1.5 تجديد رمز الوصول
```http
POST /api/auth/refresh-token
```
**الوصف:** تجديد JWT token باستخدام refresh token  

#### 1.6 تغيير كلمة المرور
```http
POST /api/auth/change-password
```
**الوصف:** تغيير كلمة مرور المستخدم  
**المصادقة:** مطلوبة  
**البيانات المطلوبة:**
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

#### 1.7 نسيان كلمة المرور
```http
POST /api/auth/forgot-password
POST /api/auth/reset-password
```
**الوصف:** إعادة تعيين كلمة المرور عبر الإيميل  

---

### 2. إدارة المستخدمين (Users) - 6 endpoints

#### 2.1 إنشاء مستخدم جديد
```http
POST /api/users
```
**الوصف:** إضافة مستخدم جديد (للإدارة)  
**المصادقة:** مطلوبة  

#### 2.2 جلب جميع المستخدمين
```http
GET /api/users
GET /api/users?page=1&limit=10
```
**الوصف:** جلب قائمة المستخدمين مع الصفحات  
**المصادقة:** مطلوبة  

#### 2.3 جلب مستخدم محدد
```http
GET /api/users/:id
```
**الوصف:** جلب بيانات مستخدم بواسطة ID  

#### 2.4 تحديث بيانات المستخدم
```http
PUT /api/users/:id
```
**الوصف:** تحديث بيانات المستخدم  
**المصادقة:** مطلوبة (المستخدم نفسه فقط)  

#### 2.5 حذف مستخدم
```http
DELETE /api/users/:id
```
**الوصف:** حذف حساب المستخدم  
**المصادقة:** مطلوبة (المستخدم نفسه فقط)  

#### 2.6 جلب المنتجات المباعة والمشتراة
```http
GET /api/users/:id/sold-items
GET /api/users/:id/bought-items
```
**الوصف:** جلب المنتجات التي باعها أو اشتراها المستخدم  

---

### 3. إدارة المنتجات (Items) - 8 endpoints

#### 3.1 إضافة منتج جديد
```http
POST /api/items
```
**الوصف:** إضافة منتج للبيع  
**المصادقة:** مطلوبة (البائعون فقط)  
**البيانات المطلوبة:**
```json
{
  "title": "iPhone 13 Pro Max 256GB",
  "description": "آيفون 13 برو ماكس بحالة ممتازة",
  "price": 4500,
  "condition": "like-new",
  "category": "category_id_here",
  "images": ["url1.jpg", "url2.jpg"],
  "location": "الرياض، المملكة العربية السعودية",
  "tags": ["آيفون", "هاتف", "ذكي"]
}
```

#### 3.2 جلب جميع المنتجات
```http
GET /api/items
GET /api/items?page=1&limit=10
GET /api/items?status=available
GET /api/items?condition=like-new
GET /api/items?search=iPhone
```
**الوصف:** جلب المنتجات مع فلترة وبحث متقدم  
**المعاملات المتاحة:**
- `page`: رقم الصفحة
- `limit`: عدد النتائج في الصفحة
- `status`: حالة المنتج (available, sold, reserved)
- `condition`: حالة المنتج (new, like-new, good, fair, poor)
- `search`: البحث النصي

#### 3.3 جلب منتج محدد
```http
GET /api/items/:id
```
**الوصف:** جلب تفاصيل منتج محدد (يزيد عدد المشاهدات)  

#### 3.4 تحديث منتج
```http
PUT /api/items/:id
```
**الوصف:** تعديل بيانات المنتج  
**المصادقة:** مطلوبة (مالك المنتج فقط)  

#### 3.5 حذف منتج
```http
DELETE /api/items/:id
```
**الوصف:** حذف منتج  
**المصادقة:** مطلوبة (مالك المنتج فقط)  

#### 3.6 جلب المنتجات حسب التصنيف
```http
GET /api/items/category/:categoryId
```
**الوصف:** جلب جميع المنتجات في تصنيف معين  

#### 3.7 تأكيد بيع المنتج
```http
POST /api/items/:id/sell/:userId
```
**الوصف:** تأكيد بيع المنتج لمشتري محدد (البائع يؤكد البيع)  
**المصادقة:** مطلوبة (البائع فقط)  
**الوظائف:**
- يغير حالة المنتج إلى "sold"
- يربط المنتج بالمشتري
- يرسل إيميل تأكيد للطرفين

#### 3.8 إبداء الاهتمام بشراء المنتج
```http
POST /api/items/:id/buy/:userId
```
**الوصف:** إبداء اهتمام بشراء المنتج (المشتري يعبر عن رغبته)  
**المصادقة:** مطلوبة (المشتري فقط)  
**الوظائف:**
- يغير حالة المنتج إلى "reserved"
- يربط المنتج بالمشتري المهتم

---

### 4. إدارة التصنيفات (Categories) - 6 endpoints

#### 4.1 إنشاء تصنيف جديد
```http
POST /api/categories
```
**الوصف:** إضافة تصنيف جديد  
**المصادقة:** مطلوبة  
**البيانات المطلوبة:**
```json
{
  "name": "إلكترونيات",
  "description": "أجهزة إلكترونية مستعملة",
  "icon": "📱",
  "color": "#007bff"
}
```

#### 4.2 جلب جميع التصنيفات
```http
GET /api/categories
GET /api/categories?includeItemCount=true
```
**الوصف:** جلب قائمة التصنيفات النشطة  
**المعاملات:**
- `includeItemCount`: إدراج عدد المنتجات في كل تصنيف

#### 4.3 جلب تصنيف محدد
```http
GET /api/categories/:id
GET /api/categories/:id?includeItems=true
```
**الوصف:** جلب تفاصيل تصنيف محدد  
**المعاملات:**
- `includeItems`: إدراج المنتجات في هذا التصنيف

#### 4.4 تحديث تصنيف
```http
PUT /api/categories/:id
```
**الوصف:** تعديل بيانات التصنيف  
**المصادقة:** مطلوبة  

#### 4.5 حذف تصنيف
```http
DELETE /api/categories/:id
```
**الوصف:** حذف تصنيف (إذا لم تكن هناك منتجات مرتبطة به)  
**المصادقة:** مطلوبة  

#### 4.6 إحصائيات التصنيف
```http
GET /api/categories/:id/stats
```
**الوصف:** جلب إحصائيات مفصلة للتصنيف  
**الاستجابة:**
```json
{
  "success": true,
  "data": {
    "category": "إلكترونيات",
    "statistics": {
      "totalItems": 25,
      "availableItems": 18,
      "soldItems": 7,
      "averagePrice": 2350.50,
      "minPrice": 100,
      "maxPrice": 5000
    }
  }
}
```

---

### 5. صحة النظام (System Health) - 2 endpoints

#### 5.1 فحص صحة الخادم
```http
GET /health
```
**الوصف:** فحص حالة الخادم وقاعدة البيانات  

#### 5.2 الصفحة الرئيسية للـ API
```http
GET /
```
**الوصف:** معلومات عامة عن الـ API وقائمة الـ endpoints  

---

## أدوار المستخدمين والصلاحيات

### 1. المشتري (buyer)
- ✅ مشاهدة جميع المنتجات
- ✅ البحث والفلترة
- ✅ إبداء اهتمام بشراء المنتجات
- ❌ إضافة منتجات للبيع

### 2. البائع (seller)
- ✅ إضافة وإدارة المنتجات
- ✅ تأكيد بيع المنتجات
- ✅ مشاهدة جميع المنتجات
- ❌ شراء المنتجات

### 3. كليهما (both)
- ✅ جميع صلاحيات البائع والمشتري
- ✅ يمكنه البيع والشراء

---

## نظام الإيميلات

يستخدم النظام خدمة Brevo SMTP لإرسال الإيميلات التالية:

### 1. إيميل الترحيب
يُرسل عند التسجيل الجديد

### 2. إيميل إعادة تعيين كلمة المرور
يُرسل عند طلب إعادة تعيين كلمة المرور

### 3. إيميل تأكيد البيع
يُرسل للبائع عند تأكيد بيع المنتج

### 4. إيميل تأكيد الشراء
يُرسل للمشتري عند تأكيد شراء المنتج

---

## حالات المنتجات

### 1. متاح (available)
المنتج معروض للبيع ومتاح للشراء

### 2. محجوز (reserved)
المنتج محجوز لمشتري معين (اهتمام مؤقت)

### 3. مباع (sold)
المنتج تم بيعه وانتهت العملية

---

## حالات المنتجات (Conditions)

| الحالة | الوصف |
|--------|--------|
| new | جديد |
| like-new | مثل الجديد |
| good | جيد |
| fair | مقبول |
| poor | ضعيف |

---

## أمثلة على الاستخدام

### 1. سيناريو كامل للبيع والشراء

```bash
# 1. تسجيل بائع
POST /api/auth/register
{
  "name": "علي البائع",
  "email": "seller@example.com",
  "password": "password123",
  "role": "seller"
}

# 2. إنشاء تصنيف
POST /api/categories
{
  "name": "إلكترونيات",
  "description": "أجهزة إلكترونية"
}

# 3. إضافة منتج
POST /api/items
{
  "title": "لابتوب HP مستعمل",
  "description": "لابتوب بحالة جيدة",
  "price": 2000,
  "condition": "good",
  "category": "category_id",
  "location": "الرياض"
}

# 4. تسجيل مشتري
POST /api/auth/register
{
  "name": "فاطمة المشترية",
  "email": "buyer@example.com",
  "password": "password123",
  "role": "buyer"
}

# 5. المشتري يبدي اهتمام
POST /api/items/:itemId/buy/:buyerId

# 6. البائع يؤكد البيع
POST /api/items/:itemId/sell/:buyerId
```

---

## معالجة الأخطاء

جميع الـ endpoints تستخدم نمط موحد للاستجابات:

### استجابة ناجحة
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* البيانات المطلوبة */ }
}
```

### استجابة خطأ
```json
{
  "success": false,
  "message": "Error description",
  "errors": ["detailed error messages"]
}
```

### رموز حالة HTTP المستخدمة
- `200` - نجح الطلب
- `201` - تم الإنشاء بنجاح
- `400` - خطأ في البيانات المرسلة
- `401` - غير مُصرح (يحتاج تسجيل دخول)
- `403` - محظور (لا يملك الصلاحية)
- `404` - غير موجود
- `409` - تضارب (مثل إيميل مكرر)
- `500` - خطأ في الخادم

---

## الأمان

### 1. المصادقة
- استخدام JWT tokens
- تشفير كلمات المرور ببcryptjs
- نظام refresh tokens

### 2. الحماية
- استخدام Helmet للحماية من الثغرات
- CORS للطلبات المتقاطعة
- التحقق من صحة البيانات المدخلة

### 3. التفويض
- نظام أدوار المستخدمين
- فحص الصلاحيات في كل endpoint
- حماية العمليات الحساسة

---

## الأداء والتحسين

### 1. قاعدة البيانات
- فهرسة للبحث السريع
- Pagination للبيانات الكبيرة  
- تحسين الاستعلامات

### 2. البحث
- البحث النصي المدمج في MongoDB
- فلترة متقدمة
- ترتيب النتائج

---

## المساهمة في التطوير

### متطلبات التطوير
```bash
# تثبيت التبعيات
npm install

# التطوير مع إعادة تحميل تلقائي
npm run dev

# بناء المشروع
npm run build

# فحص الأخطاء
npm run lint
```

### هيكل الـ commit
```
feat: إضافة ميزة جديدة
fix: إصلاح خطأ
docs: تحديث التوثيق
style: تحسين الأسلوب
refactor: إعادة هيكلة الكود
test: إضافة اختبارات
```

---

## الدعم والتواصل

- 📧 البريد الإلكتروني: support@is-used-marketplace.com
- 📱 الهاتف: +966501234567
- 🌐 الموقع: https://is-used-marketplace.com

---

## الترخيص

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

---

**آخر تحديث:** أغسطس 2025  
**الإصدار:** 1.0.0  
**المطور:** فريق Is-Used Marketplace
- **TypeScript** - Type-safe development
- **Security** - Helmet, CORS, bcrypt password hashing

## Project Structure

```
src/
├── config/          # Database and app configuration
│   └── database.ts
├── controllers/     # Request handlers
│   ├── AuthController.ts
│   ├── RegisterController.ts
│   └── UserController.ts
├── middleware/      # Authentication and other middleware
│   └── auth.ts
├── models/         # MongoDB/Mongoose models
│   ├── User.ts
│   ├── Item.ts
│   └── Category.ts
├── routes/         # API route definitions
│   ├── auth.ts
│   └── users.ts
├── types/          # TypeScript type definitions
└── index.ts        # Application entry point
```

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/refresh-token` - Refresh JWT token
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

### Users (`/api/users`)
- `POST /api/users` - Create new user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/:id/sold-items` - Get items sold by user
- `GET /api/users/:id/bought-items` - Get items bought by user

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository** (if applicable)
   ```bash
   git clone <repository-url>
   cd is-used
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   - Copy `.env` file and update with your values:
   ```bash
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   
   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/is-used-marketplace
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=7d
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
   JWT_REFRESH_EXPIRES_IN=30d
   
   # Email Configuration (for password reset)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   
   # Frontend URL (for CORS)
   FRONTEND_URL=http://localhost:3000
   
   # Bcrypt Salt Rounds
   BCRYPT_SALT_ROUNDS=12
   ```

4. **Start MongoDB**
   - Make sure MongoDB is running on your system
   - Or use MongoDB Atlas for cloud database

5. **Run the application**
   ```bash
   # Development mode (with nodemon)
   npm run dev
   
   # Build and run production
   npm run build
   npm start
   ```

### Development Scripts

- `npm run dev` - Start development server with nodemon
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run dev:build` - Build and start (useful for testing)

## User Roles

- **buyer** - Can browse and purchase items
- **seller** - Can list and sell items
- **both** - Can both buy and sell items

## Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Register/Login** to get access and refresh tokens
2. **Include JWT token** in Authorization header: `Bearer <token>`
3. **Refresh tokens** when access token expires

## Response Format

All API responses follow this format:

```json
{
  "success": true|false,
  "message": "Response message",
  "data": {
    // Response data
  },
  "errors": [
    // Validation errors (if any)
  ]
}
```

## Error Handling

- **400** - Bad Request (validation errors)
- **401** - Unauthorized (authentication required)
- **403** - Forbidden (insufficient permissions)
- **404** - Not Found
- **409** - Conflict (duplicate data)
- **500** - Internal Server Error

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Helmet.js for security headers
- CORS configuration
- Input validation and sanitization
- Protected routes with authentication middleware

## Development

### Adding New Features

1. **Create Model** (if needed) in `src/models/`
2. **Create Controller** in `src/controllers/`
3. **Create Routes** in `src/routes/`
4. **Add Middleware** (if needed) in `src/middleware/`
5. **Update main app** to use new routes

### Code Style

- Use TypeScript interfaces for all data structures
- Implement proper error handling
- Use async/await for asynchronous operations
- Follow RESTful API conventions
- Use appropriate HTTP status codes

## Testing

Currently, no tests are implemented. To add testing:

```bash
npm install --save-dev jest @types/jest supertest @types/supertest
```

## Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Set environment variables** for production

3. **Start the server**
   ```bash
   npm start
   ```

---

**آخر تحديث:** أغسطس 2025  
**الإصدار:** 1.0.0  
**المطور:** فريق Is-Used Marketplace
