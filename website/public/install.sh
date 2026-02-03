#!/usr/bin/env sh
# AISim WhiteHat — one-line installer
# Usage: curl -fsSL https://whitehat.aisim.app/install.sh | bash
# Options: --install-method npm | pnpm | git
set -e

WHITEHAT_INSTALL_METHOD="${WHITEHAT_INSTALL_METHOD:-npm}"
WHITEHAT_REPO="${WHITEHAT_REPO:-https://github.com/AISim/AISim-WhiteHat.git}"
WHITEHAT_DEFAULT_BRANCH="${WHITEHAT_DEFAULT_BRANCH:-main}"

# Parse args
while [ $# -gt 0 ]; do
  case "$1" in
    --install-method)
      WHITEHAT_INSTALL_METHOD="$2"
      shift 2
      ;;
    --install-method=*)
      WHITEHAT_INSTALL_METHOD="${1#*=}"
      shift
      ;;
    *)
      shift
      ;;
  esac
done

echo ""
echo "  ╔═══════════════════════════════════════════════════════════╗"
echo "  ║     AISim WhiteHat — AI Agent Security                   ║"
echo "  ║     Prevent the next Moltbook. Five agents. One scan.    ║"
echo "  ╚═══════════════════════════════════════════════════════════╝"
echo ""

# Ensure Node.js is available (for npm/pnpm install)
ensure_node() {
  if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -ge 18 ]; then
      return 0
    fi
    echo "Node.js $NODE_VERSION found, but v18+ required. Upgrading..."
  fi

  echo "Node.js not found or outdated. Installing..."

  # Try nvm first
  if command -v nvm >/dev/null 2>&1; then
    export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
    [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
    nvm install 20 2>/dev/null || true
    nvm use 20 2>/dev/null || true
  fi

  # Check again
  if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -ge 18 ]; then
      return 0
    fi
  fi

  # Platform-specific install
  if [ -n "$(command -v curl 2>/dev/null)" ]; then
    echo "Installing Node.js 20 LTS..."
    if [ "$(uname -s)" = "Darwin" ]; then
      # macOS
      if command -v brew >/dev/null 2>&1; then
        brew install node@20 2>/dev/null || true
      else
        curl -fsSL https://nodejs.org/dist/v20.18.0/node-v20.18.0.pkg -o /tmp/node.pkg 2>/dev/null && \
          sudo installer -pkg /tmp/node.pkg -target / 2>/dev/null || true
      fi
    else
      # Linux
      curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - 2>/dev/null && \
        sudo apt-get install -y nodejs 2>/dev/null || true
    fi
  fi

  if ! command -v node >/dev/null 2>&1; then
    echo ""
    echo "  Please install Node.js 18+ from https://nodejs.org"
    echo "  Then run this script again."
    echo ""
    exit 1
  fi
}

do_npm_install() {
  ensure_node
  echo "  Installing AISim WhiteHat via npm..."
  echo ""

  if npm install -g aisim-whitehat 2>/dev/null; then
    echo ""
    echo "  ✓ Installed successfully!"
    echo ""
    echo "  Run your first scan:"
    echo "    $ whitehat scan"
    echo "    $ whitehat scan ./my-project"
    echo ""
    return 0
  fi

  echo "  Package not on npm yet. Installing from GitHub..."
  npm install -g "git+${WHITEHAT_REPO}#main" 2>/dev/null || do_git_install
}

do_pnpm_install() {
  ensure_node

  if ! command -v pnpm >/dev/null 2>&1; then
    echo "  Installing pnpm..."
    npm install -g pnpm 2>/dev/null || true
  fi

  echo "  Installing AISim WhiteHat via pnpm..."
  echo ""

  if pnpm add -g aisim-whitehat 2>/dev/null; then
    echo ""
    echo "  ✓ Installed successfully!"
    echo ""
    echo "  Run your first scan:"
    echo "    $ whitehat scan"
    echo ""
    return 0
  fi

  pnpm add -g "git+${WHITEHAT_REPO}#main" 2>/dev/null || do_git_install
}

do_git_install() {
  ensure_node
  INSTALL_DIR="${WHITEHAT_INSTALL_DIR:-$HOME/.whitehat}"

  echo "  Cloning AISim WhiteHat (hackable install)..."
  echo "  Install directory: $INSTALL_DIR"
  echo ""

  rm -rf "$INSTALL_DIR"
  git clone --depth 1 "$WHITEHAT_REPO" "$INSTALL_DIR" 2>/dev/null || \
    git clone "$WHITEHAT_REPO" "$INSTALL_DIR"

  cd "$INSTALL_DIR"

  if [ -d "cli" ]; then
    cd cli
  fi

  npm install 2>/dev/null || pnpm install 2>/dev/null
  npm run build 2>/dev/null || true
  npm link 2>/dev/null || pnpm link --global 2>/dev/null

  echo ""
  echo "  ✓ Installed from source!"
  echo ""
  echo "  Install directory: $INSTALL_DIR"
  echo "  Edit the source and rebuild as you like."
  echo ""
  echo "  Run your first scan:"
  echo "    $ whitehat scan"
  echo ""
}

case "$WHITEHAT_INSTALL_METHOD" in
  npm)
    do_npm_install
    ;;
  pnpm)
    do_pnpm_install
    ;;
  git)
    do_git_install
    ;;
  *)
    echo "  Unknown install method: $WHITEHAT_INSTALL_METHOD"
    echo "  Use: --install-method npm | pnpm | git"
    exit 1
    ;;
esac
