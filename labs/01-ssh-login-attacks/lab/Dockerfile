FROM ubuntu:24.04
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssh-server openssh-client rsyslog sshpass \
  && rm -rf /var/lib/apt/lists/*
COPY simulate.sh /simulate.sh
CMD ["bash", "/simulate.sh"]
