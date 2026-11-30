FROM ruby:3 AS build-stage

WORKDIR /usr/app

RUN gem install jekyll jekyll-environment-variables

COPY . .

ENV BUILD_STAGE_VAR="Image building stage var"

RUN jekyll build 

FROM nginx:1.19-alpine
COPY --from=build-stage /usr/app/_site/ /usr/share/nginx/html
