
# Drop-off Detective 🕵️‍♂️

Shopflo-style checkout analytics + AI Root Cause Analysis (RCA) Copilot.

## 🚀 How to push to GitHub

If you are seeing errors while pushing, follow these exact steps in your terminal:

1. **Initialize Git** (if you haven't already):
   ```bash
   git init
   ```

2. **Add all files**:
   ```bash
   git add .
   ```

3. **Commit your changes**:
   ```bash
   git commit -m "Initial commit: Drop-off Detective"
   ```

4. **Create a new repository on GitHub** (don't initialize with README or License).

5. **Link to GitHub** (replace with your actual URL):
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/drop-off-detective.git
   ```

6. **Push the code**:
   ```bash
   git branch -M main
   git push -u origin main
   ```

## 🌐 Deployment to Vercel

1. Go to [Vercel](https://vercel.com).
2. Click **New Project** and import your GitHub repo.
3. In **Environment Variables**, add:
   - Key: `API_KEY`
   - Value: `YOUR_GEMINI_API_KEY`
4. Click **Deploy**.
