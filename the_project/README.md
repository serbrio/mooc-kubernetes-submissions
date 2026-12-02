# The project app

Recreate cluster (after it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build image:
> docker build -t todo-app:v0.3 .

Import local image to be able to use it locally:
> k3d image import todo-app:v0.3

Deploy application:
> kubectl apply -f manifests/deployment.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Delete log-output-app's ingress, so that there is no interference:
> kubectl delete ingress log-output-ingress

Deploy ingress for the project (todo-app):
> kubectl apply -f manifests/ingress.yaml

Access todo-app via http://localhost:8081
