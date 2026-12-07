# claude-desktop without Cowork

The AUR [`claude-desktop`](https://aur.archlinux.org/packages/claude-desktop) package repackages Anthropic's official Linux build. On x86_64 it hard-depends on QEMU and UEFI firmware because Cowork runs its sandbox in a local VM, which pulls in about 19 packages. This directory holds a copy of that PKGBUILD without the VM stack and its path shims, so Chat and Code install with no extra dependencies. It builds for x86_64 only.

The package is named `ho-claude-desktop` so that `yay -Syu` doesn't match it to the AUR `claude-desktop` and swap the stock build back in. It provides and conflicts with `claude-desktop`, so pacman replaces one with the other on install.

## Install

```bash
cd aur/claude-desktop
makepkg -si
```

## Upgrade

The app does not update itself on Linux, and `yay -Syu` does not report new releases for this package. Rebuild it with the new version from the AUR page:

```bash
cd aur/claude-desktop
sed -i 's/^pkgver=.*/pkgver=<new version>/' PKGBUILD
updpkgsums
makepkg -si
```

`updpkgsums` comes from `pacman-contrib`.

This copy does not pick up dependency changes the AUR maintainer makes between releases, so if a new version fails to start, compare with the AUR PKGBUILD.

To use Cowork later, switch to the stock AUR package with `yay -S claude-desktop`.
