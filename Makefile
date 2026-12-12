HUGO := ./.bin/hugo
export PATH := $(CURDIR)/.tmp/node/bin:$(CURDIR)/node_modules/.bin:$(CURDIR)/.tmp/goroot/bin:$(PATH)
export GOROOT := $(CURDIR)/.tmp/goroot

.PHONY: serve build

serve:
	$(HUGO) server -D --bind 127.0.0.1 --port 1313

build:
	$(HUGO) --minify
