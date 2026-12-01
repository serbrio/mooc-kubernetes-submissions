FROM httpd:alpine

COPY logger.sh start.sh /

COPY ./public-html/ /usr/local/apache2/htdocs/

CMD ["/bin/sh", "/start.sh",  "/usr/local/apache2/htdocs/index.html"]
