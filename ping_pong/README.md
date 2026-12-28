# Pingpong app

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build image:
> docker build -t ping-pong-app:v7 .

Import local image to be able to use it locally:
> k3d image import ping-pong-app:v7

Deploy configmap (with data for ping-pong app and postgres containers/pods):
> kubectl apply -f manifests/configmap-pingpong.yaml

Deploy statefulset and service for postgres container/pod:
> kubectl apply -f manifests/statefulset-postgresql.yaml

Deploy application (without persistent volume attached):
> kubectl apply -f manifests/deployment.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Deploy ingress if not yet deployed (which is shared with log-output-app):
> kubectl apply -f ../log_output/manifests/ingress.yaml

Access ping-pong-app via http://localhost:8081/pingpong \
Access log-output-app via http://localhost:8081/

Check logs:
> kubectl logs ping-pong-dep-...

Check persistent volume files (that ping-pong-app does not write/update any):
> docker exec k3d-k3s-default-agent-0 ls /tmp/kube/

Check postgres DB \
(that ping-pong app saves its counter into DB when requested):
> kubectl run -it --rm --restart=Never --image postgres psql-for-debugging sh \
> psql -U postgres postgres://psql-svc (password: example) \
> SELECT * FROM pings;

How to start log-output-app, see the following [readme](../log_output/README.md).