FROM nginx:1.19-alpine AS base
ENV PORT=80
COPY ./templates /etc/nginx/templates

FROM ruby:3 AS ruby-stage
WORKDIR /usr/app
RUN gem install jekyll jekyll-environment-variables
COPY ./_config.yml ./index.html ./
ENV BUILD_STAGE_VAR="Image building stage var"
RUN jekyll build
 
FROM base  
COPY --from=ruby-stage /usr/app/_site/ /etc/nginx/html/
