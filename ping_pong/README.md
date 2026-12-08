# Pingpong app

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build image:
> docker build -t ping-pong-app:v7 .

Import local image to be able to use it locally:
> k3d image import ping-pong-app:v7

Deploy application:
> kubectl apply -f manifests/deployment-persistent.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Deploy ingress (which is shared with log-output-app):
> kubectl apply -f ../log_output/manifests/ingress.yaml

Access log-output-app via http://localhost:8081/pingpong

Check logs:
> kubectl logs ping-pong-dep-...

Check persistent volume files:
> docker exec k3d-k3s-default-agent-0 ls /tmp/kube/ \
> docker exec k3d-k3s-default-agent-0 cat /tmp/kube/pong.txt

How to start log-output-app, see the following [readme](../log_output/README.md).