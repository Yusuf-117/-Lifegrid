(function (global) {
  function Engine(options) {
    this.options = Object.assign(
      {
        selector: "body",
        width: window.innerWidth,
        height: window.innerHeight,
        cellSize: 12,
        density: 0.15,
        speed: 10,
        aliveColor: "#50D8D7",
        deadColor: "transparent",
        mouseDraw: true,
        background: true,
      },
      options || {},
    );

    this.grid = [];
    this.cols = 0;
    this.rows = 0;
    this.p = null;

    this.start();
  }

  Engine.prototype.start = function () {
    var self = this;
    var target = document.querySelector(this.options.selector);
    if (!target) return;

    this.p = new p5(function (p) {
      p.setup = function () {
        var c = p.createCanvas(self.options.width, self.options.height);
        c.parent(target);

        if (self.options.background) {
          c.style("position", "absolute");
          c.style("inset", "0");
          c.style("z-index", "0");
          c.style("pointer-events", "none");
          target.style.position = "relative";
          target.style.overflow = "hidden";
        }

        p.frameRate(self.options.speed);

        self.cols = Math.floor(self.options.width / self.options.cellSize);
        self.rows = Math.floor(self.options.height / self.options.cellSize);

        self.seed();
      };

      p.draw = function () {
        p.clear();
        self.tick(p);
      };

      p.mouseMoved = function () {
        if (!self.options.mouseDraw) return;

        var x = Math.floor(p.mouseX / self.options.cellSize);
        var y = Math.floor(p.mouseY / self.options.cellSize);

        for (var yy = -1; yy <= 1; yy++) {
          for (var xx = -1; xx <= 1; xx++) {
            var nx = x + xx;
            var ny = y + yy;

            if (nx >= 0 && ny >= 0 && nx < self.cols && ny < self.rows) {
              self.grid[ny][nx] = 1;
            }
          }
        }
      };
    });
  };

  Engine.prototype.seed = function () {
    this.grid = [];

    for (var y = 0; y < this.rows; y++) {
      this.grid[y] = [];
      for (var x = 0; x < this.cols; x++) {
        this.grid[y][x] = Math.random() < this.options.density ? 1 : 0;
      }
    }
  };

  Engine.prototype.tick = function (p) {
    var next = [];
    var size = this.options.cellSize;

    for (var y = 0; y < this.rows; y++) {
      next[y] = [];

      for (var x = 0; x < this.cols; x++) {
        var alive = this.grid[y][x];
        var neighbors = 0;

        for (var yy = -1; yy <= 1; yy++) {
          for (var xx = -1; xx <= 1; xx++) {
            if (xx === 0 && yy === 0) continue;

            var nx = x + xx;
            var ny = y + yy;

            if (nx >= 0 && ny >= 0 && nx < this.cols && ny < this.rows) {
              neighbors += this.grid[ny][nx];
            }
          }
        }

        if (alive && (neighbors === 2 || neighbors === 3)) {
          next[y][x] = 1;
        } else if (!alive && neighbors === 3) {
          next[y][x] = 1;
        } else {
          next[y][x] = 0;
        }

        p.noStroke();
        p.fill(next[y][x] ? this.options.aliveColor : this.options.deadColor);
        p.rect(x * size, y * size, size, size);
      }
    }

    this.grid = next;
  };

  Engine.prototype.reset = function () {
    this.seed();
  };

  Engine.prototype.destroy = function () {
    if (this.p) this.p.remove();
  };

  global.LifeGrid = {
    init: function (options) {
      return new Engine(options);
    },
  };
})(window);
