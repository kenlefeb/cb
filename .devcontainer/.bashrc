# ============================================================================
# ProximityCB custom configurations - START
# ============================================================================

# Add your custom configurations here
export PATH="$HOME/.local/bin:$PATH"
export DOTNET_ROOT="/usr/local/share/dotnet"
export PATH="$DOTNET_ROOT:$PATH"
export XCODE_PATH="/Applications/Xcode.app"

# .NET aliases
alias dotnet-run="dotnet run"
alias dotnet-test="dotnet test"
alias dotnet-build="dotnet build"

# Git aliases
alias gs="git status"
alias gp="git pull"
alias gb="git branch"

# Directory navigation for this project
alias backend="cd /workspaces/cb/src/backend"
alias mobile="cd /workspaces/cb/src/mobile"
alias shared="cd /workspaces/cb/src/shared"
alias specs="cd /workspaces/cb/specs"

# Custom prompt
PS1='\[\033[01;32m\]\u@\h\[\033[00m\]:\[\033[01;34m\]\w\[\033[00m\]\$ '

# Add any other customizations you need
echo "ProximityCB development environment loaded!"

# ============================================================================
# ProximityCB custom configurations - END
# ============================================================================