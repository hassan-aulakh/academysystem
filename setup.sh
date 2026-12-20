#!/data/data/com.termux/files/usr/bin/bash
set -e
cd ~/academy-app

if [ -f ~/.academy_env ]; then source ~/.academy_env; fi
if [ -z "$GH_TOKEN" ]; then
  read -rp "GitHub token: " GH_TOKEN
  read -rp "Repo name: " REPO_NAME
  cat > ~/.academy_env <<ENV
export GH_TOKEN="$GH_TOKEN"
export REPO_NAME="$REPO_NAME"
ENV
  source ~/.academy_env
fi

pkg install -y git gh >/dev/null 2>&1 || true
echo "$GH_TOKEN" | gh auth login --with-token
gh auth setup-git
GH_USER=$(gh api user -q .login)
echo "user: $GH_USER  repo: $REPO_NAME"

git init -b main 2>/dev/null || true
git config user.name "$GH_USER"
git config user.email "${GH_USER}@users.noreply.github.com"
git add -A
git commit -m "academy app" || true

if ! gh repo view "$GH_USER/$REPO_NAME" >/dev/null 2>&1; then
  gh repo create "$GH_USER/$REPO_NAME" --public --source=. --remote=origin --push
else
  git remote set-url origin "https://github.com/$GH_USER/$REPO_NAME.git" 2>/dev/null || git remote add origin "https://github.com/$GH_USER/$REPO_NAME.git"
  git push -u origin main
fi

echo ""
echo "Done → https://github.com/$GH_USER/$REPO_NAME"
