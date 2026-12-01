# Log output app

Recreate cluster (after it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build image:
> docker build -t log-output-app:v1 .

Import local image to be able to use it locally:
> k3d image import log-output-app:v1

Deploy application:
> kubectl apply -f manifests/deployment.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Deploy ingress:
> kubectl apply -f manifests/ingress.yaml

Access log-output-app via http://localhost:8081
