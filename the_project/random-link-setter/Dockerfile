FROM alpine

RUN apk add --no-cache curl

WORKDIR /usr/app

COPY random-link-setter.sh .

RUN chmod a+x ./random-link-setter.sh

ENTRYPOINT ["./random-link-setter.sh"]
