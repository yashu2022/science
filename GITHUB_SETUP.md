# 🚀 GitHub Setup Instructions

Your AI Science Master game is now ready to be pushed to GitHub! Follow these steps:

## Step 1: Create a New GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `ai-science-master` (or your preferred name)
   - **Description**: "An exciting AI-powered educational game for kids to explore science"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

## Step 2: Push Your Code to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/ai-science-master.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

### Complete Commands (Copy & Paste)

Open your terminal in the `science app` folder and run:

```bash
# Set your remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/ai-science-master.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 3: Verify Your Repository

1. Refresh your GitHub repository page
2. You should see all your files:
   - ✅ index.html
   - ✅ styles.css
   - ✅ script.js
   - ✅ README.md
   - ✅ .gitignore

## 🌐 Enable GitHub Pages (Optional)

To host your game online for free:

1. Go to your repository on GitHub
2. Click **"Settings"** tab
3. Scroll down to **"Pages"** in the left sidebar
4. Under **"Source"**, select **"main"** branch
5. Click **"Save"**
6. Wait a few minutes, then your game will be live at:
   ```
   https://YOUR_USERNAME.github.io/ai-science-master/
   ```

## 📝 Future Updates

When you make changes to your game:

```bash
# Stage all changes
git add .

# Commit with a message
git commit -m "Your update description"

# Push to GitHub
git push
```

## 🔑 Important Note About API Keys

**Never commit your actual Gemini API key to GitHub!**

The current code has a placeholder `YOUR_API_KEY_HERE`. Users should:
1. Get their own API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add it through the game's settings panel, or
3. Edit the file locally (but never commit it)

## ✅ Repository Status

- ✅ Git initialized
- ✅ All files added
- ✅ Initial commit created
- ✅ README.md with full documentation
- ✅ .gitignore configured
- ⏳ Ready to push to GitHub!

---

**Next Step**: Create your GitHub repository and run the push commands above! 🚀
