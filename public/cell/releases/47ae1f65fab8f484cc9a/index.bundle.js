"use strict";
(self["webpackChunkwebgpu_collab_stringed_entities"] = self["webpackChunkwebgpu_collab_stringed_entities"] || []).push([["index"],{

/***/ "../../repos/cell-whole-behaviour/node_modules/lil-gui/dist/lil-gui.esm.js":
/*!*********************************************************************************!*\
  !*** ../../repos/cell-whole-behaviour/node_modules/lil-gui/dist/lil-gui.esm.js ***!
  \*********************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BooleanController: () => (/* binding */ BooleanController),
/* harmony export */   ColorController: () => (/* binding */ ColorController),
/* harmony export */   Controller: () => (/* binding */ Controller),
/* harmony export */   FunctionController: () => (/* binding */ FunctionController),
/* harmony export */   GUI: () => (/* binding */ GUI),
/* harmony export */   NumberController: () => (/* binding */ NumberController),
/* harmony export */   OptionController: () => (/* binding */ OptionController),
/* harmony export */   StringController: () => (/* binding */ StringController),
/* harmony export */   "default": () => (/* binding */ GUI)
/* harmony export */ });
/**
 * lil-gui
 * https://lil-gui.georgealways.com
 * @version 0.20.0
 * @author George Michael Brower
 * @license MIT
 */

/**
 * Base class for all controllers.
 */
class Controller {

	constructor( parent, object, property, className, elementType = 'div' ) {

		/**
		 * The GUI that contains this controller.
		 * @type {GUI}
		 */
		this.parent = parent;

		/**
		 * The object this controller will modify.
		 * @type {object}
		 */
		this.object = object;

		/**
		 * The name of the property to control.
		 * @type {string}
		 */
		this.property = property;

		/**
		 * Used to determine if the controller is disabled.
		 * Use `controller.disable( true|false )` to modify this value.
		 * @type {boolean}
		 */
		this._disabled = false;

		/**
		 * Used to determine if the Controller is hidden.
		 * Use `controller.show()` or `controller.hide()` to change this.
		 * @type {boolean}
		 */
		this._hidden = false;

		/**
		 * The value of `object[ property ]` when the controller was created.
		 * @type {any}
		 */
		this.initialValue = this.getValue();

		/**
		 * The outermost container DOM element for this controller.
		 * @type {HTMLElement}
		 */
		this.domElement = document.createElement( elementType );
		this.domElement.classList.add( 'controller' );
		this.domElement.classList.add( className );

		/**
		 * The DOM element that contains the controller's name.
		 * @type {HTMLElement}
		 */
		this.$name = document.createElement( 'div' );
		this.$name.classList.add( 'name' );

		Controller.nextNameID = Controller.nextNameID || 0;
		this.$name.id = `lil-gui-name-${++Controller.nextNameID}`;

		/**
		 * The DOM element that contains the controller's "widget" (which differs by controller type).
		 * @type {HTMLElement}
		 */
		this.$widget = document.createElement( 'div' );
		this.$widget.classList.add( 'widget' );

		/**
		 * The DOM element that receives the disabled attribute when using disable().
		 * @type {HTMLElement}
		 */
		this.$disable = this.$widget;

		this.domElement.appendChild( this.$name );
		this.domElement.appendChild( this.$widget );

		// Don't fire global key events while typing in a controller
		this.domElement.addEventListener( 'keydown', e => e.stopPropagation() );
		this.domElement.addEventListener( 'keyup', e => e.stopPropagation() );

		this.parent.children.push( this );
		this.parent.controllers.push( this );

		this.parent.$children.appendChild( this.domElement );

		this._listenCallback = this._listenCallback.bind( this );

		this.name( property );

	}

	/**
	 * Sets the name of the controller and its label in the GUI.
	 * @param {string} name
	 * @returns {this}
	 */
	name( name ) {
		/**
		 * The controller's name. Use `controller.name( 'Name' )` to modify this value.
		 * @type {string}
		 */
		this._name = name;
		this.$name.textContent = name;
		return this;
	}

	/**
	 * Pass a function to be called whenever the value is modified by this controller.
	 * The function receives the new value as its first parameter. The value of `this` will be the
	 * controller.
	 *
	 * For function controllers, the `onChange` callback will be fired on click, after the function
	 * executes.
	 * @param {Function} callback
	 * @returns {this}
	 * @example
	 * const controller = gui.add( object, 'property' );
	 *
	 * controller.onChange( function( v ) {
	 * 	console.log( 'The value is now ' + v );
	 * 	console.assert( this === controller );
	 * } );
	 */
	onChange( callback ) {
		/**
		 * Used to access the function bound to `onChange` events. Don't modify this value directly.
		 * Use the `controller.onChange( callback )` method instead.
		 * @type {Function}
		 */
		this._onChange = callback;
		return this;
	}

	/**
	 * Calls the onChange methods of this controller and its parent GUI.
	 * @protected
	 */
	_callOnChange() {

		this.parent._callOnChange( this );

		if ( this._onChange !== undefined ) {
			this._onChange.call( this, this.getValue() );
		}

		this._changed = true;

	}

	/**
	 * Pass a function to be called after this controller has been modified and loses focus.
	 * @param {Function} callback
	 * @returns {this}
	 * @example
	 * const controller = gui.add( object, 'property' );
	 *
	 * controller.onFinishChange( function( v ) {
	 * 	console.log( 'Changes complete: ' + v );
	 * 	console.assert( this === controller );
	 * } );
	 */
	onFinishChange( callback ) {
		/**
		 * Used to access the function bound to `onFinishChange` events. Don't modify this value
		 * directly. Use the `controller.onFinishChange( callback )` method instead.
		 * @type {Function}
		 */
		this._onFinishChange = callback;
		return this;
	}

	/**
	 * Should be called by Controller when its widgets lose focus.
	 * @protected
	 */
	_callOnFinishChange() {

		if ( this._changed ) {

			this.parent._callOnFinishChange( this );

			if ( this._onFinishChange !== undefined ) {
				this._onFinishChange.call( this, this.getValue() );
			}

		}

		this._changed = false;

	}

	/**
	 * Sets the controller back to its initial value.
	 * @returns {this}
	 */
	reset() {
		this.setValue( this.initialValue );
		this._callOnFinishChange();
		return this;
	}

	/**
	 * Enables this controller.
	 * @param {boolean} enabled
	 * @returns {this}
	 * @example
	 * controller.enable();
	 * controller.enable( false ); // disable
	 * controller.enable( controller._disabled ); // toggle
	 */
	enable( enabled = true ) {
		return this.disable( !enabled );
	}

	/**
	 * Disables this controller.
	 * @param {boolean} disabled
	 * @returns {this}
	 * @example
	 * controller.disable();
	 * controller.disable( false ); // enable
	 * controller.disable( !controller._disabled ); // toggle
	 */
	disable( disabled = true ) {

		if ( disabled === this._disabled ) return this;

		this._disabled = disabled;

		this.domElement.classList.toggle( 'disabled', disabled );
		this.$disable.toggleAttribute( 'disabled', disabled );

		return this;

	}

	/**
	 * Shows the Controller after it's been hidden.
	 * @param {boolean} show
	 * @returns {this}
	 * @example
	 * controller.show();
	 * controller.show( false ); // hide
	 * controller.show( controller._hidden ); // toggle
	 */
	show( show = true ) {

		this._hidden = !show;

		this.domElement.style.display = this._hidden ? 'none' : '';

		return this;

	}

	/**
	 * Hides the Controller.
	 * @returns {this}
	 */
	hide() {
		return this.show( false );
	}

	/**
	 * Changes this controller into a dropdown of options.
	 *
	 * Calling this method on an option controller will simply update the options. However, if this
	 * controller was not already an option controller, old references to this controller are
	 * destroyed, and a new controller is added to the end of the GUI.
	 * @example
	 * // safe usage
	 *
	 * gui.add( obj, 'prop1' ).options( [ 'a', 'b', 'c' ] );
	 * gui.add( obj, 'prop2' ).options( { Big: 10, Small: 1 } );
	 * gui.add( obj, 'prop3' );
	 *
	 * // danger
	 *
	 * const ctrl1 = gui.add( obj, 'prop1' );
	 * gui.add( obj, 'prop2' );
	 *
	 * // calling options out of order adds a new controller to the end...
	 * const ctrl2 = ctrl1.options( [ 'a', 'b', 'c' ] );
	 *
	 * // ...and ctrl1 now references a controller that doesn't exist
	 * assert( ctrl2 !== ctrl1 )
	 * @param {object|Array} options
	 * @returns {Controller}
	 */
	options( options ) {
		const controller = this.parent.add( this.object, this.property, options );
		controller.name( this._name );
		this.destroy();
		return controller;
	}

	/**
	 * Sets the minimum value. Only works on number controllers.
	 * @param {number} min
	 * @returns {this}
	 */
	min( min ) {
		return this;
	}

	/**
	 * Sets the maximum value. Only works on number controllers.
	 * @param {number} max
	 * @returns {this}
	 */
	max( max ) {
		return this;
	}

	/**
	 * Values set by this controller will be rounded to multiples of `step`. Only works on number
	 * controllers.
	 * @param {number} step
	 * @returns {this}
	 */
	step( step ) {
		return this;
	}

	/**
	 * Rounds the displayed value to a fixed number of decimals, without affecting the actual value
	 * like `step()`. Only works on number controllers.
	 * @example
	 * gui.add( object, 'property' ).listen().decimals( 4 );
	 * @param {number} decimals
	 * @returns {this}
	 */
	decimals( decimals ) {
		return this;
	}

	/**
	 * Calls `updateDisplay()` every animation frame. Pass `false` to stop listening.
	 * @param {boolean} listen
	 * @returns {this}
	 */
	listen( listen = true ) {

		/**
		 * Used to determine if the controller is currently listening. Don't modify this value
		 * directly. Use the `controller.listen( true|false )` method instead.
		 * @type {boolean}
		 */
		this._listening = listen;

		if ( this._listenCallbackID !== undefined ) {
			cancelAnimationFrame( this._listenCallbackID );
			this._listenCallbackID = undefined;
		}

		if ( this._listening ) {
			this._listenCallback();
		}

		return this;

	}

	_listenCallback() {

		this._listenCallbackID = requestAnimationFrame( this._listenCallback );

		// To prevent framerate loss, make sure the value has changed before updating the display.
		// Note: save() is used here instead of getValue() only because of ColorController. The !== operator
		// won't work for color objects or arrays, but ColorController.save() always returns a string.

		const curValue = this.save();

		if ( curValue !== this._listenPrevValue ) {
			this.updateDisplay();
		}

		this._listenPrevValue = curValue;

	}

	/**
	 * Returns `object[ property ]`.
	 * @returns {any}
	 */
	getValue() {
		return this.object[ this.property ];
	}

	/**
	 * Sets the value of `object[ property ]`, invokes any `onChange` handlers and updates the display.
	 * @param {any} value
	 * @returns {this}
	 */
	setValue( value ) {

		if ( this.getValue() !== value ) {

			this.object[ this.property ] = value;
			this._callOnChange();
			this.updateDisplay();

		}

		return this;

	}

	/**
	 * Updates the display to keep it in sync with the current value. Useful for updating your
	 * controllers when their values have been modified outside of the GUI.
	 * @returns {this}
	 */
	updateDisplay() {
		return this;
	}

	load( value ) {
		this.setValue( value );
		this._callOnFinishChange();
		return this;
	}

	save() {
		return this.getValue();
	}

	/**
	 * Destroys this controller and removes it from the parent GUI.
	 */
	destroy() {
		this.listen( false );
		this.parent.children.splice( this.parent.children.indexOf( this ), 1 );
		this.parent.controllers.splice( this.parent.controllers.indexOf( this ), 1 );
		this.parent.$children.removeChild( this.domElement );
	}

}

class BooleanController extends Controller {

	constructor( parent, object, property ) {

		super( parent, object, property, 'boolean', 'label' );

		this.$input = document.createElement( 'input' );
		this.$input.setAttribute( 'type', 'checkbox' );
		this.$input.setAttribute( 'aria-labelledby', this.$name.id );

		this.$widget.appendChild( this.$input );

		this.$input.addEventListener( 'change', () => {
			this.setValue( this.$input.checked );
			this._callOnFinishChange();
		} );

		this.$disable = this.$input;

		this.updateDisplay();

	}

	updateDisplay() {
		this.$input.checked = this.getValue();
		return this;
	}

}

function normalizeColorString( string ) {

	let match, result;

	if ( match = string.match( /(#|0x)?([a-f0-9]{6})/i ) ) {

		result = match[ 2 ];

	} else if ( match = string.match( /rgb\(\s*(\d*)\s*,\s*(\d*)\s*,\s*(\d*)\s*\)/ ) ) {

		result = parseInt( match[ 1 ] ).toString( 16 ).padStart( 2, 0 )
			+ parseInt( match[ 2 ] ).toString( 16 ).padStart( 2, 0 )
			+ parseInt( match[ 3 ] ).toString( 16 ).padStart( 2, 0 );

	} else if ( match = string.match( /^#?([a-f0-9])([a-f0-9])([a-f0-9])$/i ) ) {

		result = match[ 1 ] + match[ 1 ] + match[ 2 ] + match[ 2 ] + match[ 3 ] + match[ 3 ];

	}

	if ( result ) {
		return '#' + result;
	}

	return false;

}

const STRING = {
	isPrimitive: true,
	match: v => typeof v === 'string',
	fromHexString: normalizeColorString,
	toHexString: normalizeColorString
};

const INT = {
	isPrimitive: true,
	match: v => typeof v === 'number',
	fromHexString: string => parseInt( string.substring( 1 ), 16 ),
	toHexString: value => '#' + value.toString( 16 ).padStart( 6, 0 )
};

const ARRAY = {
	isPrimitive: false,

	// The arrow function is here to appease tree shakers like esbuild or webpack.
	// See https://esbuild.github.io/api/#tree-shaking
	match: v => Array.isArray( v ),

	fromHexString( string, target, rgbScale = 1 ) {

		const int = INT.fromHexString( string );

		target[ 0 ] = ( int >> 16 & 255 ) / 255 * rgbScale;
		target[ 1 ] = ( int >> 8 & 255 ) / 255 * rgbScale;
		target[ 2 ] = ( int & 255 ) / 255 * rgbScale;

	},
	toHexString( [ r, g, b ], rgbScale = 1 ) {

		rgbScale = 255 / rgbScale;

		const int = ( r * rgbScale ) << 16 ^
			( g * rgbScale ) << 8 ^
			( b * rgbScale ) << 0;

		return INT.toHexString( int );

	}
};

const OBJECT = {
	isPrimitive: false,
	match: v => Object( v ) === v,
	fromHexString( string, target, rgbScale = 1 ) {

		const int = INT.fromHexString( string );

		target.r = ( int >> 16 & 255 ) / 255 * rgbScale;
		target.g = ( int >> 8 & 255 ) / 255 * rgbScale;
		target.b = ( int & 255 ) / 255 * rgbScale;

	},
	toHexString( { r, g, b }, rgbScale = 1 ) {

		rgbScale = 255 / rgbScale;

		const int = ( r * rgbScale ) << 16 ^
			( g * rgbScale ) << 8 ^
			( b * rgbScale ) << 0;

		return INT.toHexString( int );

	}
};

const FORMATS = [ STRING, INT, ARRAY, OBJECT ];

function getColorFormat( value ) {
	return FORMATS.find( format => format.match( value ) );
}

class ColorController extends Controller {

	constructor( parent, object, property, rgbScale ) {

		super( parent, object, property, 'color' );

		this.$input = document.createElement( 'input' );
		this.$input.setAttribute( 'type', 'color' );
		this.$input.setAttribute( 'tabindex', -1 );
		this.$input.setAttribute( 'aria-labelledby', this.$name.id );

		this.$text = document.createElement( 'input' );
		this.$text.setAttribute( 'type', 'text' );
		this.$text.setAttribute( 'spellcheck', 'false' );
		this.$text.setAttribute( 'aria-labelledby', this.$name.id );

		this.$display = document.createElement( 'div' );
		this.$display.classList.add( 'display' );

		this.$display.appendChild( this.$input );
		this.$widget.appendChild( this.$display );
		this.$widget.appendChild( this.$text );

		this._format = getColorFormat( this.initialValue );
		this._rgbScale = rgbScale;

		this._initialValueHexString = this.save();
		this._textFocused = false;

		this.$input.addEventListener( 'input', () => {
			this._setValueFromHexString( this.$input.value );
		} );

		this.$input.addEventListener( 'blur', () => {
			this._callOnFinishChange();
		} );

		this.$text.addEventListener( 'input', () => {
			const tryParse = normalizeColorString( this.$text.value );
			if ( tryParse ) {
				this._setValueFromHexString( tryParse );
			}
		} );

		this.$text.addEventListener( 'focus', () => {
			this._textFocused = true;
			this.$text.select();
		} );

		this.$text.addEventListener( 'blur', () => {
			this._textFocused = false;
			this.updateDisplay();
			this._callOnFinishChange();
		} );

		this.$disable = this.$text;

		this.updateDisplay();

	}

	reset() {
		this._setValueFromHexString( this._initialValueHexString );
		return this;
	}

	_setValueFromHexString( value ) {

		if ( this._format.isPrimitive ) {

			const newValue = this._format.fromHexString( value );
			this.setValue( newValue );

		} else {

			this._format.fromHexString( value, this.getValue(), this._rgbScale );
			this._callOnChange();
			this.updateDisplay();

		}

	}

	save() {
		return this._format.toHexString( this.getValue(), this._rgbScale );
	}

	load( value ) {
		this._setValueFromHexString( value );
		this._callOnFinishChange();
		return this;
	}

	updateDisplay() {
		this.$input.value = this._format.toHexString( this.getValue(), this._rgbScale );
		if ( !this._textFocused ) {
			this.$text.value = this.$input.value.substring( 1 );
		}
		this.$display.style.backgroundColor = this.$input.value;
		return this;
	}

}

class FunctionController extends Controller {

	constructor( parent, object, property ) {

		super( parent, object, property, 'function' );

		// Buttons are the only case where widget contains name
		this.$button = document.createElement( 'button' );
		this.$button.appendChild( this.$name );
		this.$widget.appendChild( this.$button );

		this.$button.addEventListener( 'click', e => {
			e.preventDefault();
			this.getValue().call( this.object );
			this._callOnChange();
		} );

		// enables :active pseudo class on mobile
		this.$button.addEventListener( 'touchstart', () => {}, { passive: true } );

		this.$disable = this.$button;

	}

}

class NumberController extends Controller {

	constructor( parent, object, property, min, max, step ) {

		super( parent, object, property, 'number' );

		this._initInput();

		this.min( min );
		this.max( max );

		const stepExplicit = step !== undefined;
		this.step( stepExplicit ? step : this._getImplicitStep(), stepExplicit );

		this.updateDisplay();

	}

	decimals( decimals ) {
		this._decimals = decimals;
		this.updateDisplay();
		return this;
	}

	min( min ) {
		this._min = min;
		this._onUpdateMinMax();
		return this;
	}

	max( max ) {
		this._max = max;
		this._onUpdateMinMax();
		return this;
	}

	step( step, explicit = true ) {
		this._step = step;
		this._stepExplicit = explicit;
		return this;
	}

	updateDisplay() {

		const value = this.getValue();

		if ( this._hasSlider ) {

			let percent = ( value - this._min ) / ( this._max - this._min );
			percent = Math.max( 0, Math.min( percent, 1 ) );

			this.$fill.style.width = percent * 100 + '%';

		}

		if ( !this._inputFocused ) {
			this.$input.value = this._decimals === undefined ? value : value.toFixed( this._decimals );
		}

		return this;

	}

	_initInput() {

		this.$input = document.createElement( 'input' );
		this.$input.setAttribute( 'type', 'text' );
		this.$input.setAttribute( 'aria-labelledby', this.$name.id );

		// On touch devices only, use input[type=number] to force a numeric keyboard.
		// Ideally we could use one input type everywhere, but [type=number] has quirks
		// on desktop, and [inputmode=decimal] has quirks on iOS.
		// See https://github.com/georgealways/lil-gui/pull/16

		const isTouch = window.matchMedia( '(pointer: coarse)' ).matches;

		if ( isTouch ) {
			this.$input.setAttribute( 'type', 'number' );
			this.$input.setAttribute( 'step', 'any' );
		}

		this.$widget.appendChild( this.$input );

		this.$disable = this.$input;

		const onInput = () => {

			let value = parseFloat( this.$input.value );

			if ( isNaN( value ) ) return;

			if ( this._stepExplicit ) {
				value = this._snap( value );
			}

			this.setValue( this._clamp( value ) );

		};

		// Keys & mouse wheel
		// ---------------------------------------------------------------------

		const increment = delta => {

			const value = parseFloat( this.$input.value );

			if ( isNaN( value ) ) return;

			this._snapClampSetValue( value + delta );

			// Force the input to updateDisplay when it's focused
			this.$input.value = this.getValue();

		};

		const onKeyDown = e => {
			// Using `e.key` instead of `e.code` also catches NumpadEnter
			if ( e.key === 'Enter' ) {
				this.$input.blur();
			}
			if ( e.code === 'ArrowUp' ) {
				e.preventDefault();
				increment( this._step * this._arrowKeyMultiplier( e ) );
			}
			if ( e.code === 'ArrowDown' ) {
				e.preventDefault();
				increment( this._step * this._arrowKeyMultiplier( e ) * -1 );
			}
		};

		const onWheel = e => {
			if ( this._inputFocused ) {
				e.preventDefault();
				increment( this._step * this._normalizeMouseWheel( e ) );
			}
		};

		// Vertical drag
		// ---------------------------------------------------------------------

		let testingForVerticalDrag = false,
			initClientX,
			initClientY,
			prevClientY,
			initValue,
			dragDelta;

		// Once the mouse is dragged more than DRAG_THRESH px on any axis, we decide
		// on the user's intent: horizontal means highlight, vertical means drag.
		const DRAG_THRESH = 5;

		const onMouseDown = e => {

			initClientX = e.clientX;
			initClientY = prevClientY = e.clientY;
			testingForVerticalDrag = true;

			initValue = this.getValue();
			dragDelta = 0;

			window.addEventListener( 'mousemove', onMouseMove );
			window.addEventListener( 'mouseup', onMouseUp );

		};

		const onMouseMove = e => {

			if ( testingForVerticalDrag ) {

				const dx = e.clientX - initClientX;
				const dy = e.clientY - initClientY;

				if ( Math.abs( dy ) > DRAG_THRESH ) {

					e.preventDefault();
					this.$input.blur();
					testingForVerticalDrag = false;
					this._setDraggingStyle( true, 'vertical' );

				} else if ( Math.abs( dx ) > DRAG_THRESH ) {

					onMouseUp();

				}

			}

			// This isn't an else so that the first move counts towards dragDelta
			if ( !testingForVerticalDrag ) {

				const dy = e.clientY - prevClientY;

				dragDelta -= dy * this._step * this._arrowKeyMultiplier( e );

				// Clamp dragDelta so we don't have 'dead space' after dragging past bounds.
				// We're okay with the fact that bounds can be undefined here.
				if ( initValue + dragDelta > this._max ) {
					dragDelta = this._max - initValue;
				} else if ( initValue + dragDelta < this._min ) {
					dragDelta = this._min - initValue;
				}

				this._snapClampSetValue( initValue + dragDelta );

			}

			prevClientY = e.clientY;

		};

		const onMouseUp = () => {
			this._setDraggingStyle( false, 'vertical' );
			this._callOnFinishChange();
			window.removeEventListener( 'mousemove', onMouseMove );
			window.removeEventListener( 'mouseup', onMouseUp );
		};

		// Focus state & onFinishChange
		// ---------------------------------------------------------------------

		const onFocus = () => {
			this._inputFocused = true;
		};

		const onBlur = () => {
			this._inputFocused = false;
			this.updateDisplay();
			this._callOnFinishChange();
		};

		this.$input.addEventListener( 'input', onInput );
		this.$input.addEventListener( 'keydown', onKeyDown );
		this.$input.addEventListener( 'wheel', onWheel, { passive: false } );
		this.$input.addEventListener( 'mousedown', onMouseDown );
		this.$input.addEventListener( 'focus', onFocus );
		this.$input.addEventListener( 'blur', onBlur );

	}

	_initSlider() {

		this._hasSlider = true;

		// Build DOM
		// ---------------------------------------------------------------------

		this.$slider = document.createElement( 'div' );
		this.$slider.classList.add( 'slider' );

		this.$fill = document.createElement( 'div' );
		this.$fill.classList.add( 'fill' );

		this.$slider.appendChild( this.$fill );
		this.$widget.insertBefore( this.$slider, this.$input );

		this.domElement.classList.add( 'hasSlider' );

		// Map clientX to value
		// ---------------------------------------------------------------------

		const map = ( v, a, b, c, d ) => {
			return ( v - a ) / ( b - a ) * ( d - c ) + c;
		};

		const setValueFromX = clientX => {
			const rect = this.$slider.getBoundingClientRect();
			let value = map( clientX, rect.left, rect.right, this._min, this._max );
			this._snapClampSetValue( value );
		};

		// Mouse drag
		// ---------------------------------------------------------------------

		const mouseDown = e => {
			this._setDraggingStyle( true );
			setValueFromX( e.clientX );
			window.addEventListener( 'mousemove', mouseMove );
			window.addEventListener( 'mouseup', mouseUp );
		};

		const mouseMove = e => {
			setValueFromX( e.clientX );
		};

		const mouseUp = () => {
			this._callOnFinishChange();
			this._setDraggingStyle( false );
			window.removeEventListener( 'mousemove', mouseMove );
			window.removeEventListener( 'mouseup', mouseUp );
		};

		// Touch drag
		// ---------------------------------------------------------------------

		let testingForScroll = false, prevClientX, prevClientY;

		const beginTouchDrag = e => {
			e.preventDefault();
			this._setDraggingStyle( true );
			setValueFromX( e.touches[ 0 ].clientX );
			testingForScroll = false;
		};

		const onTouchStart = e => {

			if ( e.touches.length > 1 ) return;

			// If we're in a scrollable container, we should wait for the first
			// touchmove to see if the user is trying to slide or scroll.
			if ( this._hasScrollBar ) {

				prevClientX = e.touches[ 0 ].clientX;
				prevClientY = e.touches[ 0 ].clientY;
				testingForScroll = true;

			} else {

				// Otherwise, we can set the value straight away on touchstart.
				beginTouchDrag( e );

			}

			window.addEventListener( 'touchmove', onTouchMove, { passive: false } );
			window.addEventListener( 'touchend', onTouchEnd );

		};

		const onTouchMove = e => {

			if ( testingForScroll ) {

				const dx = e.touches[ 0 ].clientX - prevClientX;
				const dy = e.touches[ 0 ].clientY - prevClientY;

				if ( Math.abs( dx ) > Math.abs( dy ) ) {

					// We moved horizontally, set the value and stop checking.
					beginTouchDrag( e );

				} else {

					// This was, in fact, an attempt to scroll. Abort.
					window.removeEventListener( 'touchmove', onTouchMove );
					window.removeEventListener( 'touchend', onTouchEnd );

				}

			} else {

				e.preventDefault();
				setValueFromX( e.touches[ 0 ].clientX );

			}

		};

		const onTouchEnd = () => {
			this._callOnFinishChange();
			this._setDraggingStyle( false );
			window.removeEventListener( 'touchmove', onTouchMove );
			window.removeEventListener( 'touchend', onTouchEnd );
		};

		// Mouse wheel
		// ---------------------------------------------------------------------

		// We have to use a debounced function to call onFinishChange because
		// there's no way to tell when the user is "done" mouse-wheeling.
		const callOnFinishChange = this._callOnFinishChange.bind( this );
		const WHEEL_DEBOUNCE_TIME = 400;
		let wheelFinishChangeTimeout;

		const onWheel = e => {

			// ignore vertical wheels if there's a scrollbar
			const isVertical = Math.abs( e.deltaX ) < Math.abs( e.deltaY );
			if ( isVertical && this._hasScrollBar ) return;

			e.preventDefault();

			// set value
			const delta = this._normalizeMouseWheel( e ) * this._step;
			this._snapClampSetValue( this.getValue() + delta );

			// force the input to updateDisplay when it's focused
			this.$input.value = this.getValue();

			// debounce onFinishChange
			clearTimeout( wheelFinishChangeTimeout );
			wheelFinishChangeTimeout = setTimeout( callOnFinishChange, WHEEL_DEBOUNCE_TIME );

		};

		this.$slider.addEventListener( 'mousedown', mouseDown );
		this.$slider.addEventListener( 'touchstart', onTouchStart, { passive: false } );
		this.$slider.addEventListener( 'wheel', onWheel, { passive: false } );

	}

	_setDraggingStyle( active, axis = 'horizontal' ) {
		if ( this.$slider ) {
			this.$slider.classList.toggle( 'active', active );
		}
		document.body.classList.toggle( 'lil-gui-dragging', active );
		document.body.classList.toggle( `lil-gui-${axis}`, active );
	}

	_getImplicitStep() {

		if ( this._hasMin && this._hasMax ) {
			return ( this._max - this._min ) / 1000;
		}

		return 0.1;

	}

	_onUpdateMinMax() {

		if ( !this._hasSlider && this._hasMin && this._hasMax ) {

			// If this is the first time we're hearing about min and max
			// and we haven't explicitly stated what our step is, let's
			// update that too.
			if ( !this._stepExplicit ) {
				this.step( this._getImplicitStep(), false );
			}

			this._initSlider();
			this.updateDisplay();

		}

	}

	_normalizeMouseWheel( e ) {

		let { deltaX, deltaY } = e;

		// Safari and Chrome report weird non-integral values for a notched wheel,
		// but still expose actual lines scrolled via wheelDelta. Notched wheels
		// should behave the same way as arrow keys.
		if ( Math.floor( e.deltaY ) !== e.deltaY && e.wheelDelta ) {
			deltaX = 0;
			deltaY = -e.wheelDelta / 120;
			deltaY *= this._stepExplicit ? 1 : 10;
		}

		const wheel = deltaX + -deltaY;

		return wheel;

	}

	_arrowKeyMultiplier( e ) {

		let mult = this._stepExplicit ? 1 : 10;

		if ( e.shiftKey ) {
			mult *= 10;
		} else if ( e.altKey ) {
			mult /= 10;
		}

		return mult;

	}

	_snap( value ) {

		// Make the steps "start" at min or max.
		let offset = 0;
		if ( this._hasMin ) {
			offset = this._min;
		} else if ( this._hasMax ) {
			offset = this._max;
		}

		value -= offset;

		value = Math.round( value / this._step ) * this._step;

		value += offset;

		// Used to prevent "flyaway" decimals like 1.00000000000001
		value = parseFloat( value.toPrecision( 15 ) );

		return value;

	}

	_clamp( value ) {
		// either condition is false if min or max is undefined
		if ( value < this._min ) value = this._min;
		if ( value > this._max ) value = this._max;
		return value;
	}

	_snapClampSetValue( value ) {
		this.setValue( this._clamp( this._snap( value ) ) );
	}

	get _hasScrollBar() {
		const root = this.parent.root.$children;
		return root.scrollHeight > root.clientHeight;
	}

	get _hasMin() {
		return this._min !== undefined;
	}

	get _hasMax() {
		return this._max !== undefined;
	}

}

class OptionController extends Controller {

	constructor( parent, object, property, options ) {

		super( parent, object, property, 'option' );

		this.$select = document.createElement( 'select' );
		this.$select.setAttribute( 'aria-labelledby', this.$name.id );

		this.$display = document.createElement( 'div' );
		this.$display.classList.add( 'display' );

		this.$select.addEventListener( 'change', () => {
			this.setValue( this._values[ this.$select.selectedIndex ] );
			this._callOnFinishChange();
		} );

		this.$select.addEventListener( 'focus', () => {
			this.$display.classList.add( 'focus' );
		} );

		this.$select.addEventListener( 'blur', () => {
			this.$display.classList.remove( 'focus' );
		} );

		this.$widget.appendChild( this.$select );
		this.$widget.appendChild( this.$display );

		this.$disable = this.$select;

		this.options( options );

	}

	options( options ) {

		this._values = Array.isArray( options ) ? options : Object.values( options );
		this._names = Array.isArray( options ) ? options : Object.keys( options );

		this.$select.replaceChildren();

		this._names.forEach( name => {
			const $option = document.createElement( 'option' );
			$option.textContent = name;
			this.$select.appendChild( $option );
		} );

		this.updateDisplay();

		return this;

	}

	updateDisplay() {
		const value = this.getValue();
		const index = this._values.indexOf( value );
		this.$select.selectedIndex = index;
		this.$display.textContent = index === -1 ? value : this._names[ index ];
		return this;
	}

}

class StringController extends Controller {

	constructor( parent, object, property ) {

		super( parent, object, property, 'string' );

		this.$input = document.createElement( 'input' );
		this.$input.setAttribute( 'type', 'text' );
		this.$input.setAttribute( 'spellcheck', 'false' );
		this.$input.setAttribute( 'aria-labelledby', this.$name.id );

		this.$input.addEventListener( 'input', () => {
			this.setValue( this.$input.value );
		} );

		this.$input.addEventListener( 'keydown', e => {
			if ( e.code === 'Enter' ) {
				this.$input.blur();
			}
		} );

		this.$input.addEventListener( 'blur', () => {
			this._callOnFinishChange();
		} );

		this.$widget.appendChild( this.$input );

		this.$disable = this.$input;

		this.updateDisplay();

	}

	updateDisplay() {
		this.$input.value = this.getValue();
		return this;
	}

}

var stylesheet = `.lil-gui {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: 1;
  font-weight: normal;
  font-style: normal;
  text-align: left;
  color: var(--text-color);
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  --background-color: #1f1f1f;
  --text-color: #ebebeb;
  --title-background-color: #111111;
  --title-text-color: #ebebeb;
  --widget-color: #424242;
  --hover-color: #4f4f4f;
  --focus-color: #595959;
  --number-color: #2cc9ff;
  --string-color: #a2db3c;
  --font-size: 11px;
  --input-font-size: 11px;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono: Menlo, Monaco, Consolas, "Droid Sans Mono", monospace;
  --padding: 4px;
  --spacing: 4px;
  --widget-height: 20px;
  --title-height: calc(var(--widget-height) + var(--spacing) * 1.25);
  --name-width: 45%;
  --slider-knob-width: 2px;
  --slider-input-width: 27%;
  --color-input-width: 27%;
  --slider-input-min-width: 45px;
  --color-input-min-width: 45px;
  --folder-indent: 7px;
  --widget-padding: 0 0 0 3px;
  --widget-border-radius: 2px;
  --checkbox-size: calc(0.75 * var(--widget-height));
  --scrollbar-width: 5px;
}
.lil-gui, .lil-gui * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.lil-gui.root {
  width: var(--width, 245px);
  display: flex;
  flex-direction: column;
  background: var(--background-color);
}
.lil-gui.root > .title {
  background: var(--title-background-color);
  color: var(--title-text-color);
}
.lil-gui.root > .children {
  overflow-x: hidden;
  overflow-y: auto;
}
.lil-gui.root > .children::-webkit-scrollbar {
  width: var(--scrollbar-width);
  height: var(--scrollbar-width);
  background: var(--background-color);
}
.lil-gui.root > .children::-webkit-scrollbar-thumb {
  border-radius: var(--scrollbar-width);
  background: var(--focus-color);
}
@media (pointer: coarse) {
  .lil-gui.allow-touch-styles, .lil-gui.allow-touch-styles .lil-gui {
    --widget-height: 28px;
    --padding: 6px;
    --spacing: 6px;
    --font-size: 13px;
    --input-font-size: 16px;
    --folder-indent: 10px;
    --scrollbar-width: 7px;
    --slider-input-min-width: 50px;
    --color-input-min-width: 65px;
  }
}
.lil-gui.force-touch-styles, .lil-gui.force-touch-styles .lil-gui {
  --widget-height: 28px;
  --padding: 6px;
  --spacing: 6px;
  --font-size: 13px;
  --input-font-size: 16px;
  --folder-indent: 10px;
  --scrollbar-width: 7px;
  --slider-input-min-width: 50px;
  --color-input-min-width: 65px;
}
.lil-gui.autoPlace {
  max-height: 100%;
  position: fixed;
  top: 0;
  right: 15px;
  z-index: 1001;
}

.lil-gui .controller {
  display: flex;
  align-items: center;
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
}
.lil-gui .controller.disabled {
  opacity: 0.5;
}
.lil-gui .controller.disabled, .lil-gui .controller.disabled * {
  pointer-events: none !important;
}
.lil-gui .controller > .name {
  min-width: var(--name-width);
  flex-shrink: 0;
  white-space: pre;
  padding-right: var(--spacing);
  line-height: var(--widget-height);
}
.lil-gui .controller .widget {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--widget-height);
}
.lil-gui .controller.string input {
  color: var(--string-color);
}
.lil-gui .controller.boolean {
  cursor: pointer;
}
.lil-gui .controller.color .display {
  width: 100%;
  height: var(--widget-height);
  border-radius: var(--widget-border-radius);
  position: relative;
}
@media (hover: hover) {
  .lil-gui .controller.color .display:hover:before {
    content: " ";
    display: block;
    position: absolute;
    border-radius: var(--widget-border-radius);
    border: 1px solid #fff9;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
}
.lil-gui .controller.color input[type=color] {
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.lil-gui .controller.color input[type=text] {
  margin-left: var(--spacing);
  font-family: var(--font-family-mono);
  min-width: var(--color-input-min-width);
  width: var(--color-input-width);
  flex-shrink: 0;
}
.lil-gui .controller.option select {
  opacity: 0;
  position: absolute;
  width: 100%;
  max-width: 100%;
}
.lil-gui .controller.option .display {
  position: relative;
  pointer-events: none;
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  line-height: var(--widget-height);
  max-width: 100%;
  overflow: hidden;
  word-break: break-all;
  padding-left: 0.55em;
  padding-right: 1.75em;
  background: var(--widget-color);
}
@media (hover: hover) {
  .lil-gui .controller.option .display.focus {
    background: var(--focus-color);
  }
}
.lil-gui .controller.option .display.active {
  background: var(--focus-color);
}
.lil-gui .controller.option .display:after {
  font-family: "lil-gui";
  content: "↕";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  padding-right: 0.375em;
}
.lil-gui .controller.option .widget,
.lil-gui .controller.option select {
  cursor: pointer;
}
@media (hover: hover) {
  .lil-gui .controller.option .widget:hover .display {
    background: var(--hover-color);
  }
}
.lil-gui .controller.number input {
  color: var(--number-color);
}
.lil-gui .controller.number.hasSlider input {
  margin-left: var(--spacing);
  width: var(--slider-input-width);
  min-width: var(--slider-input-min-width);
  flex-shrink: 0;
}
.lil-gui .controller.number .slider {
  width: 100%;
  height: var(--widget-height);
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
  padding-right: var(--slider-knob-width);
  overflow: hidden;
  cursor: ew-resize;
  touch-action: pan-y;
}
@media (hover: hover) {
  .lil-gui .controller.number .slider:hover {
    background: var(--hover-color);
  }
}
.lil-gui .controller.number .slider.active {
  background: var(--focus-color);
}
.lil-gui .controller.number .slider.active .fill {
  opacity: 0.95;
}
.lil-gui .controller.number .fill {
  height: 100%;
  border-right: var(--slider-knob-width) solid var(--number-color);
  box-sizing: content-box;
}

.lil-gui-dragging .lil-gui {
  --hover-color: var(--widget-color);
}
.lil-gui-dragging * {
  cursor: ew-resize !important;
}

.lil-gui-dragging.lil-gui-vertical * {
  cursor: ns-resize !important;
}

.lil-gui .title {
  height: var(--title-height);
  font-weight: 600;
  padding: 0 var(--padding);
  width: 100%;
  text-align: left;
  background: none;
  text-decoration-skip: objects;
}
.lil-gui .title:before {
  font-family: "lil-gui";
  content: "▾";
  padding-right: 2px;
  display: inline-block;
}
.lil-gui .title:active {
  background: var(--title-background-color);
  opacity: 0.75;
}
@media (hover: hover) {
  body:not(.lil-gui-dragging) .lil-gui .title:hover {
    background: var(--title-background-color);
    opacity: 0.85;
  }
  .lil-gui .title:focus {
    text-decoration: underline var(--focus-color);
  }
}
.lil-gui.root > .title:focus {
  text-decoration: none !important;
}
.lil-gui.closed > .title:before {
  content: "▸";
}
.lil-gui.closed > .children {
  transform: translateY(-7px);
  opacity: 0;
}
.lil-gui.closed:not(.transition) > .children {
  display: none;
}
.lil-gui.transition > .children {
  transition-duration: 300ms;
  transition-property: height, opacity, transform;
  transition-timing-function: cubic-bezier(0.2, 0.6, 0.35, 1);
  overflow: hidden;
  pointer-events: none;
}
.lil-gui .children:empty:before {
  content: "Empty";
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
  display: block;
  height: var(--widget-height);
  font-style: italic;
  line-height: var(--widget-height);
  opacity: 0.5;
}
.lil-gui.root > .children > .lil-gui > .title {
  border: 0 solid var(--widget-color);
  border-width: 1px 0;
  transition: border-color 300ms;
}
.lil-gui.root > .children > .lil-gui.closed > .title {
  border-bottom-color: transparent;
}
.lil-gui + .controller {
  border-top: 1px solid var(--widget-color);
  margin-top: 0;
  padding-top: var(--spacing);
}
.lil-gui .lil-gui .lil-gui > .title {
  border: none;
}
.lil-gui .lil-gui .lil-gui > .children {
  border: none;
  margin-left: var(--folder-indent);
  border-left: 2px solid var(--widget-color);
}
.lil-gui .lil-gui .controller {
  border: none;
}

.lil-gui label, .lil-gui input, .lil-gui button {
  -webkit-tap-highlight-color: transparent;
}
.lil-gui input {
  border: 0;
  outline: none;
  font-family: var(--font-family);
  font-size: var(--input-font-size);
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  background: var(--widget-color);
  color: var(--text-color);
  width: 100%;
}
@media (hover: hover) {
  .lil-gui input:hover {
    background: var(--hover-color);
  }
  .lil-gui input:active {
    background: var(--focus-color);
  }
}
.lil-gui input:disabled {
  opacity: 1;
}
.lil-gui input[type=text],
.lil-gui input[type=number] {
  padding: var(--widget-padding);
  -moz-appearance: textfield;
}
.lil-gui input[type=text]:focus,
.lil-gui input[type=number]:focus {
  background: var(--focus-color);
}
.lil-gui input[type=checkbox] {
  appearance: none;
  width: var(--checkbox-size);
  height: var(--checkbox-size);
  border-radius: var(--widget-border-radius);
  text-align: center;
  cursor: pointer;
}
.lil-gui input[type=checkbox]:checked:before {
  font-family: "lil-gui";
  content: "✓";
  font-size: var(--checkbox-size);
  line-height: var(--checkbox-size);
}
@media (hover: hover) {
  .lil-gui input[type=checkbox]:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui button {
  outline: none;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: var(--font-size);
  color: var(--text-color);
  width: 100%;
  border: none;
}
.lil-gui .controller button {
  height: var(--widget-height);
  text-transform: none;
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
}
@media (hover: hover) {
  .lil-gui .controller button:hover {
    background: var(--hover-color);
  }
  .lil-gui .controller button:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui .controller button:active {
  background: var(--focus-color);
}

@font-face {
  font-family: "lil-gui";
  src: url("data:application/font-woff;charset=utf-8;base64,d09GRgABAAAAAAUsAAsAAAAACJwAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABHU1VCAAABCAAAAH4AAADAImwmYE9TLzIAAAGIAAAAPwAAAGBKqH5SY21hcAAAAcgAAAD0AAACrukyyJBnbHlmAAACvAAAAF8AAACEIZpWH2hlYWQAAAMcAAAAJwAAADZfcj2zaGhlYQAAA0QAAAAYAAAAJAC5AHhobXR4AAADXAAAABAAAABMAZAAAGxvY2EAAANsAAAAFAAAACgCEgIybWF4cAAAA4AAAAAeAAAAIAEfABJuYW1lAAADoAAAASIAAAIK9SUU/XBvc3QAAATEAAAAZgAAAJCTcMc2eJxVjbEOgjAURU+hFRBK1dGRL+ALnAiToyMLEzFpnPz/eAshwSa97517c/MwwJmeB9kwPl+0cf5+uGPZXsqPu4nvZabcSZldZ6kfyWnomFY/eScKqZNWupKJO6kXN3K9uCVoL7iInPr1X5baXs3tjuMqCtzEuagm/AAlzQgPAAB4nGNgYRBlnMDAysDAYM/gBiT5oLQBAwuDJAMDEwMrMwNWEJDmmsJwgCFeXZghBcjlZMgFCzOiKOIFAB71Bb8AeJy1kjFuwkAQRZ+DwRAwBtNQRUGKQ8OdKCAWUhAgKLhIuAsVSpWz5Bbkj3dEgYiUIszqWdpZe+Z7/wB1oCYmIoboiwiLT2WjKl/jscrHfGg/pKdMkyklC5Zs2LEfHYpjcRoPzme9MWWmk3dWbK9ObkWkikOetJ554fWyoEsmdSlt+uR0pCJR34b6t/TVg1SY3sYvdf8vuiKrpyaDXDISiegp17p7579Gp3p++y7HPAiY9pmTibljrr85qSidtlg4+l25GLCaS8e6rRxNBmsnERunKbaOObRz7N72ju5vdAjYpBXHgJylOAVsMseDAPEP8LYoUHicY2BiAAEfhiAGJgZWBgZ7RnFRdnVJELCQlBSRlATJMoLV2DK4glSYs6ubq5vbKrJLSbGrgEmovDuDJVhe3VzcXFwNLCOILB/C4IuQ1xTn5FPilBTj5FPmBAB4WwoqAHicY2BkYGAA4sk1sR/j+W2+MnAzpDBgAyEMQUCSg4EJxAEAwUgFHgB4nGNgZGBgSGFggJMhDIwMqEAYAByHATJ4nGNgAIIUNEwmAABl3AGReJxjYAACIQYlBiMGJ3wQAEcQBEV4nGNgZGBgEGZgY2BiAAEQyQWEDAz/wXwGAAsPATIAAHicXdBNSsNAHAXwl35iA0UQXYnMShfS9GPZA7T7LgIu03SSpkwzYTIt1BN4Ak/gKTyAeCxfw39jZkjymzcvAwmAW/wgwHUEGDb36+jQQ3GXGot79L24jxCP4gHzF/EIr4jEIe7wxhOC3g2TMYy4Q7+Lu/SHuEd/ivt4wJd4wPxbPEKMX3GI5+DJFGaSn4qNzk8mcbKSR6xdXdhSzaOZJGtdapd4vVPbi6rP+cL7TGXOHtXKll4bY1Xl7EGnPtp7Xy2n00zyKLVHfkHBa4IcJ2oD3cgggWvt/V/FbDrUlEUJhTn/0azVWbNTNr0Ens8de1tceK9xZmfB1CPjOmPH4kitmvOubcNpmVTN3oFJyjzCvnmrwhJTzqzVj9jiSX911FjeAAB4nG3HMRKCMBBA0f0giiKi4DU8k0V2GWbIZDOh4PoWWvq6J5V8If9NVNQcaDhyouXMhY4rPTcG7jwYmXhKq8Wz+p762aNaeYXom2n3m2dLTVgsrCgFJ7OTmIkYbwIbC6vIB7WmFfAAAA==") format("woff");
}`;

function _injectStyles( cssContent ) {
	const injected = document.createElement( 'style' );
	injected.innerHTML = cssContent;
	const before = document.querySelector( 'head link[rel=stylesheet], head style' );
	if ( before ) {
		document.head.insertBefore( injected, before );
	} else {
		document.head.appendChild( injected );
	}
}


let stylesInjected = false;

class GUI {

	/**
	 * Creates a panel that holds controllers.
	 * @example
	 * new GUI();
	 * new GUI( { container: document.getElementById( 'custom' ) } );
	 *
	 * @param {object} [options]
	 * @param {boolean} [options.autoPlace=true]
	 * Adds the GUI to `document.body` and fixes it to the top right of the page.
	 *
	 * @param {HTMLElement} [options.container]
	 * Adds the GUI to this DOM element. Overrides `autoPlace`.
	 *
	 * @param {number} [options.width=245]
	 * Width of the GUI in pixels, usually set when name labels become too long. Note that you can make
	 * name labels wider in CSS with `.lil‑gui { ‑‑name‑width: 55% }`.
	 *
	 * @param {string} [options.title=Controls]
	 * Name to display in the title bar.
	 *
	 * @param {boolean} [options.closeFolders=false]
	 * Pass `true` to close all folders in this GUI by default.
	 *
	 * @param {boolean} [options.injectStyles=true]
	 * Injects the default stylesheet into the page if this is the first GUI.
	 * Pass `false` to use your own stylesheet.
	 *
	 * @param {number} [options.touchStyles=true]
	 * Makes controllers larger on touch devices. Pass `false` to disable touch styles.
	 *
	 * @param {GUI} [options.parent]
	 * Adds this GUI as a child in another GUI. Usually this is done for you by `addFolder()`.
	 */
	constructor( {
		parent,
		autoPlace = parent === undefined,
		container,
		width,
		title = 'Controls',
		closeFolders = false,
		injectStyles = true,
		touchStyles = true
	} = {} ) {

		/**
		 * The GUI containing this folder, or `undefined` if this is the root GUI.
		 * @type {GUI}
		 */
		this.parent = parent;

		/**
		 * The top level GUI containing this folder, or `this` if this is the root GUI.
		 * @type {GUI}
		 */
		this.root = parent ? parent.root : this;

		/**
		 * The list of controllers and folders contained by this GUI.
		 * @type {Array<GUI|Controller>}
		 */
		this.children = [];

		/**
		 * The list of controllers contained by this GUI.
		 * @type {Array<Controller>}
		 */
		this.controllers = [];

		/**
		 * The list of folders contained by this GUI.
		 * @type {Array<GUI>}
		 */
		this.folders = [];

		/**
		 * Used to determine if the GUI is closed. Use `gui.open()` or `gui.close()` to change this.
		 * @type {boolean}
		 */
		this._closed = false;

		/**
		 * Used to determine if the GUI is hidden. Use `gui.show()` or `gui.hide()` to change this.
		 * @type {boolean}
		 */
		this._hidden = false;

		/**
		 * The outermost container element.
		 * @type {HTMLElement}
		 */
		this.domElement = document.createElement( 'div' );
		this.domElement.classList.add( 'lil-gui' );

		/**
		 * The DOM element that contains the title.
		 * @type {HTMLElement}
		 */
		this.$title = document.createElement( 'button' );
		this.$title.classList.add( 'title' );
		this.$title.setAttribute( 'aria-expanded', true );

		this.$title.addEventListener( 'click', () => this.openAnimated( this._closed ) );

		// enables :active pseudo class on mobile
		this.$title.addEventListener( 'touchstart', () => {}, { passive: true } );

		/**
		 * The DOM element that contains children.
		 * @type {HTMLElement}
		 */
		this.$children = document.createElement( 'div' );
		this.$children.classList.add( 'children' );

		this.domElement.appendChild( this.$title );
		this.domElement.appendChild( this.$children );

		this.title( title );

		if ( this.parent ) {

			this.parent.children.push( this );
			this.parent.folders.push( this );

			this.parent.$children.appendChild( this.domElement );

			// Stop the constructor early, everything onward only applies to root GUI's
			return;

		}

		this.domElement.classList.add( 'root' );

		if ( touchStyles ) {
			this.domElement.classList.add( 'allow-touch-styles' );
		}

		// Inject stylesheet if we haven't done that yet
		if ( !stylesInjected && injectStyles ) {
			_injectStyles( stylesheet );
			stylesInjected = true;
		}

		if ( container ) {

			container.appendChild( this.domElement );

		} else if ( autoPlace ) {

			this.domElement.classList.add( 'autoPlace' );
			document.body.appendChild( this.domElement );

		}

		if ( width ) {
			this.domElement.style.setProperty( '--width', width + 'px' );
		}

		this._closeFolders = closeFolders;

	}

	/**
	 * Adds a controller to the GUI, inferring controller type using the `typeof` operator.
	 * @example
	 * gui.add( object, 'property' );
	 * gui.add( object, 'number', 0, 100, 1 );
	 * gui.add( object, 'options', [ 1, 2, 3 ] );
	 *
	 * @param {object} object The object the controller will modify.
	 * @param {string} property Name of the property to control.
	 * @param {number|object|Array} [$1] Minimum value for number controllers, or the set of
	 * selectable values for a dropdown.
	 * @param {number} [max] Maximum value for number controllers.
	 * @param {number} [step] Step value for number controllers.
	 * @returns {Controller}
	 */
	add( object, property, $1, max, step ) {

		if ( Object( $1 ) === $1 ) {

			return new OptionController( this, object, property, $1 );

		}

		const initialValue = object[ property ];

		switch ( typeof initialValue ) {

			case 'number':

				return new NumberController( this, object, property, $1, max, step );

			case 'boolean':

				return new BooleanController( this, object, property );

			case 'string':

				return new StringController( this, object, property );

			case 'function':

				return new FunctionController( this, object, property );

		}

		console.error( `gui.add failed
	property:`, property, `
	object:`, object, `
	value:`, initialValue );

	}

	/**
	 * Adds a color controller to the GUI.
	 * @example
	 * params = {
	 * 	cssColor: '#ff00ff',
	 * 	rgbColor: { r: 0, g: 0.2, b: 0.4 },
	 * 	customRange: [ 0, 127, 255 ],
	 * };
	 *
	 * gui.addColor( params, 'cssColor' );
	 * gui.addColor( params, 'rgbColor' );
	 * gui.addColor( params, 'customRange', 255 );
	 *
	 * @param {object} object The object the controller will modify.
	 * @param {string} property Name of the property to control.
	 * @param {number} rgbScale Maximum value for a color channel when using an RGB color. You may
	 * need to set this to 255 if your colors are too bright.
	 * @returns {Controller}
	 */
	addColor( object, property, rgbScale = 1 ) {
		return new ColorController( this, object, property, rgbScale );
	}

	/**
	 * Adds a folder to the GUI, which is just another GUI. This method returns
	 * the nested GUI so you can add controllers to it.
	 * @example
	 * const folder = gui.addFolder( 'Position' );
	 * folder.add( position, 'x' );
	 * folder.add( position, 'y' );
	 * folder.add( position, 'z' );
	 *
	 * @param {string} title Name to display in the folder's title bar.
	 * @returns {GUI}
	 */
	addFolder( title ) {
		const folder = new GUI( { parent: this, title } );
		if ( this.root._closeFolders ) folder.close();
		return folder;
	}

	/**
	 * Recalls values that were saved with `gui.save()`.
	 * @param {object} obj
	 * @param {boolean} recursive Pass false to exclude folders descending from this GUI.
	 * @returns {this}
	 */
	load( obj, recursive = true ) {

		if ( obj.controllers ) {

			this.controllers.forEach( c => {

				if ( c instanceof FunctionController ) return;

				if ( c._name in obj.controllers ) {
					c.load( obj.controllers[ c._name ] );
				}

			} );

		}

		if ( recursive && obj.folders ) {

			this.folders.forEach( f => {

				if ( f._title in obj.folders ) {
					f.load( obj.folders[ f._title ] );
				}

			} );

		}

		return this;

	}

	/**
	 * Returns an object mapping controller names to values. The object can be passed to `gui.load()` to
	 * recall these values.
	 * @example
	 * {
	 * 	controllers: {
	 * 		prop1: 1,
	 * 		prop2: 'value',
	 * 		...
	 * 	},
	 * 	folders: {
	 * 		folderName1: { controllers, folders },
	 * 		folderName2: { controllers, folders }
	 * 		...
	 * 	}
	 * }
	 *
	 * @param {boolean} recursive Pass false to exclude folders descending from this GUI.
	 * @returns {object}
	 */
	save( recursive = true ) {

		const obj = {
			controllers: {},
			folders: {}
		};

		this.controllers.forEach( c => {

			if ( c instanceof FunctionController ) return;

			if ( c._name in obj.controllers ) {
				throw new Error( `Cannot save GUI with duplicate property "${c._name}"` );
			}

			obj.controllers[ c._name ] = c.save();

		} );

		if ( recursive ) {

			this.folders.forEach( f => {

				if ( f._title in obj.folders ) {
					throw new Error( `Cannot save GUI with duplicate folder "${f._title}"` );
				}

				obj.folders[ f._title ] = f.save();

			} );

		}

		return obj;

	}

	/**
	 * Opens a GUI or folder. GUI and folders are open by default.
	 * @param {boolean} open Pass false to close.
	 * @returns {this}
	 * @example
	 * gui.open(); // open
	 * gui.open( false ); // close
	 * gui.open( gui._closed ); // toggle
	 */
	open( open = true ) {

		this._setClosed( !open );

		this.$title.setAttribute( 'aria-expanded', !this._closed );
		this.domElement.classList.toggle( 'closed', this._closed );

		return this;

	}

	/**
	 * Closes the GUI.
	 * @returns {this}
	 */
	close() {
		return this.open( false );
	}

	_setClosed( closed ) {
		if ( this._closed === closed ) return;
		this._closed = closed;
		this._callOnOpenClose( this );
	}

	/**
	 * Shows the GUI after it's been hidden.
	 * @param {boolean} show
	 * @returns {this}
	 * @example
	 * gui.show();
	 * gui.show( false ); // hide
	 * gui.show( gui._hidden ); // toggle
	 */
	show( show = true ) {

		this._hidden = !show;

		this.domElement.style.display = this._hidden ? 'none' : '';

		return this;

	}

	/**
	 * Hides the GUI.
	 * @returns {this}
	 */
	hide() {
		return this.show( false );
	}

	openAnimated( open = true ) {

		// set state immediately
		this._setClosed( !open );

		this.$title.setAttribute( 'aria-expanded', !this._closed );

		// wait for next frame to measure $children
		requestAnimationFrame( () => {

			// explicitly set initial height for transition
			const initialHeight = this.$children.clientHeight;
			this.$children.style.height = initialHeight + 'px';

			this.domElement.classList.add( 'transition' );

			const onTransitionEnd = e => {
				if ( e.target !== this.$children ) return;
				this.$children.style.height = '';
				this.domElement.classList.remove( 'transition' );
				this.$children.removeEventListener( 'transitionend', onTransitionEnd );
			};

			this.$children.addEventListener( 'transitionend', onTransitionEnd );

			// todo: this is wrong if children's scrollHeight makes for a gui taller than maxHeight
			const targetHeight = !open ? 0 : this.$children.scrollHeight;

			this.domElement.classList.toggle( 'closed', !open );

			requestAnimationFrame( () => {
				this.$children.style.height = targetHeight + 'px';
			} );

		} );

		return this;

	}

	/**
	 * Change the title of this GUI.
	 * @param {string} title
	 * @returns {this}
	 */
	title( title ) {
		/**
		 * Current title of the GUI. Use `gui.title( 'Title' )` to modify this value.
		 * @type {string}
		 */
		this._title = title;
		this.$title.textContent = title;
		return this;
	}

	/**
	 * Resets all controllers to their initial values.
	 * @param {boolean} recursive Pass false to exclude folders descending from this GUI.
	 * @returns {this}
	 */
	reset( recursive = true ) {
		const controllers = recursive ? this.controllersRecursive() : this.controllers;
		controllers.forEach( c => c.reset() );
		return this;
	}

	/**
	 * Pass a function to be called whenever a controller in this GUI changes.
	 * @param {function({object:object, property:string, value:any, controller:Controller})} callback
	 * @returns {this}
	 * @example
	 * gui.onChange( event => {
	 * 	event.object     // object that was modified
	 * 	event.property   // string, name of property
	 * 	event.value      // new value of controller
	 * 	event.controller // controller that was modified
	 * } );
	 */
	onChange( callback ) {
		/**
		 * Used to access the function bound to `onChange` events. Don't modify this value
		 * directly. Use the `gui.onChange( callback )` method instead.
		 * @type {Function}
		 */
		this._onChange = callback;
		return this;
	}

	_callOnChange( controller ) {

		if ( this.parent ) {
			this.parent._callOnChange( controller );
		}

		if ( this._onChange !== undefined ) {
			this._onChange.call( this, {
				object: controller.object,
				property: controller.property,
				value: controller.getValue(),
				controller
			} );
		}
	}

	/**
	 * Pass a function to be called whenever a controller in this GUI has finished changing.
	 * @param {function({object:object, property:string, value:any, controller:Controller})} callback
	 * @returns {this}
	 * @example
	 * gui.onFinishChange( event => {
	 * 	event.object     // object that was modified
	 * 	event.property   // string, name of property
	 * 	event.value      // new value of controller
	 * 	event.controller // controller that was modified
	 * } );
	 */
	onFinishChange( callback ) {
		/**
		 * Used to access the function bound to `onFinishChange` events. Don't modify this value
		 * directly. Use the `gui.onFinishChange( callback )` method instead.
		 * @type {Function}
		 */
		this._onFinishChange = callback;
		return this;
	}

	_callOnFinishChange( controller ) {

		if ( this.parent ) {
			this.parent._callOnFinishChange( controller );
		}

		if ( this._onFinishChange !== undefined ) {
			this._onFinishChange.call( this, {
				object: controller.object,
				property: controller.property,
				value: controller.getValue(),
				controller
			} );
		}
	}

	/**
	 * Pass a function to be called when this GUI or its descendants are opened or closed.
	 * @param {function(GUI)} callback
	 * @returns {this}
	 * @example
	 * gui.onOpenClose( changedGUI => {
	 * 	console.log( changedGUI._closed );
	 * } );
	 */
	onOpenClose( callback ) {
		this._onOpenClose = callback;
		return this;
	}

	_callOnOpenClose( changedGUI ) {
		if ( this.parent ) {
			this.parent._callOnOpenClose( changedGUI );
		}

		if ( this._onOpenClose !== undefined ) {
			this._onOpenClose.call( this, changedGUI );
		}
	}

	/**
	 * Destroys all DOM elements and event listeners associated with this GUI.
	 */
	destroy() {

		if ( this.parent ) {
			this.parent.children.splice( this.parent.children.indexOf( this ), 1 );
			this.parent.folders.splice( this.parent.folders.indexOf( this ), 1 );
		}

		if ( this.domElement.parentElement ) {
			this.domElement.parentElement.removeChild( this.domElement );
		}

		Array.from( this.children ).forEach( c => c.destroy() );

	}

	/**
	 * Returns an array of controllers contained by this GUI and its descendents.
	 * @returns {Controller[]}
	 */
	controllersRecursive() {
		let controllers = Array.from( this.controllers );
		this.folders.forEach( f => {
			controllers = controllers.concat( f.controllersRecursive() );
		} );
		return controllers;
	}

	/**
	 * Returns an array of folders contained by this GUI and its descendents.
	 * @returns {GUI[]}
	 */
	foldersRecursive() {
		let folders = Array.from( this.folders );
		this.folders.forEach( f => {
			folders = folders.concat( f.foldersRecursive() );
		} );
		return folders;
	}

}




/***/ }),

/***/ "./src/contact-recovery.ts":
/*!*********************************!*\
  !*** ./src/contact-recovery.ts ***!
  \*********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ContactRecovery: () => (/* binding */ ContactRecovery),
/* harmony export */   checkpointDetails: () => (/* binding */ checkpointDetails),
/* harmony export */   classifyCheckpoint: () => (/* binding */ classifyCheckpoint)
/* harmony export */ });
function classifyCheckpoint(s, fixedArea) {
    const finite = [
        s.cell.area,
        s.cell.centroidX,
        s.cell.centroidY,
        s.cell.left,
        s.cell.right,
        s.cell.top,
        s.cell.bottom,
        s.actinBalanceError,
        s.insidePolymerBeads,
        s.inPolymer,
        s.crossingFilamentBonds,
        s.brokenLinks,
        s.cycles,
    ].every(Number.isFinite);
    if (!finite ||
        s.cell.area <= 0 ||
        s.actinBalanceError !== 0 ||
        s.brokenLinks !== 0 ||
        s.cycles !== 0 ||
        !Number.isInteger(s.insidePolymerBeads) ||
        !Number.isInteger(s.inPolymer) ||
        s.insidePolymerBeads < 0 ||
        s.insidePolymerBeads > s.inPolymer ||
        !Number.isInteger(s.crossingFilamentBonds) ||
        s.crossingFilamentBonds < 0 ||
        (fixedArea && Math.abs(s.cell.area - 1) > 0.001))
        return "fatal";
    if (s.crossingFilamentBonds === 0 && s.insidePolymerBeads === s.inPolymer)
        return "valid";
    // Counts identify residual contacts, not corruption. The repair's displacement,
    // iteration and elapsed-time limits decide whether these can be corrected.
    return "contacts";
}
function checkpointDetails(s) {
    return {
        step: s.step,
        mass: s.actinBalanceError,
        insideF: s.insidePolymerBeads,
        totalF: s.inPolymer,
        outsideF: s.inPolymer - s.insidePolymerBeads,
        crossings: s.crossingFilamentBonds,
        brokenLinks: s.brokenLinks,
        cycles: s.cycles,
        area: s.cell.area,
        centroidX: s.cell.centroidX,
        centroidY: s.cell.centroidY,
    };
}
// Called synchronously from the asynchronous diagnostic callback, but never
// awaited by that callback. The active flag freezes new physics submissions.
class ContactRecovery {
    active = false;
    history = [];
    pending = null;
    deps;
    constructor(deps) {
        this.deps = deps;
    }
    wait() {
        return this.pending ?? Promise.resolve();
    }
    request(trigger) {
        if (this.active)
            return this.wait();
        this.active = true;
        const d = this.deps, started = d.now();
        const record = {
            triggerStep: trigger.step,
            initialCrossings: trigger.crossingFilamentBonds,
            initialOutside: trigger.inPolymer - trigger.insidePolymerBeads,
            passes: 0,
            outcome: "checking",
            maxDisplacement: 0,
        };
        this.history.push(record);
        if (this.history.length > 32)
            this.history.shift();
        let backedUp = false;
        const checkBudget = () => {
            if (d.now() - started > 5000)
                throw Error("Contact recovery exceeded its time budget");
        };
        const run = async () => {
            try {
                d.notice(`Rechecking contacts: ${record.initialOutside} outside bead(s), ${trigger.crossingFilamentBonds} crossing(s)…`);
                let state = await d.inspect();
                record.latest = checkpointDetails(state);
                checkBudget();
                record.currentStep = state.step;
                let kind = classifyCheckpoint(state, d.fixedArea());
                if (kind === "valid") {
                    record.outcome = "fresh-state-clean";
                    d.notice("Current state verified; continuing.");
                    return;
                }
                if (kind !== "contacts")
                    throw Error(`Current state has a non-contact invariant failure: ${JSON.stringify(record.latest)}`);
                await d.begin();
                backedUp = true;
                for (const iterations of [4, 8, 16, 32]) {
                    checkBudget();
                    d.notice(`Correcting contact residuals (${record.passes + iterations} extra passes)…`);
                    record.maxDisplacement = await d.repair(iterations);
                    record.passes += iterations;
                    if (!Number.isFinite(record.maxDisplacement) || record.maxDisplacement > d.maxDisplacement())
                        throw Error("Contact correction exceeded its displacement budget");
                    state = await d.inspect();
                    record.latest = checkpointDetails(state);
                    checkBudget();
                    if (state.step !== record.currentStep)
                        throw Error("Physics advanced during contact recovery");
                    kind = classifyCheckpoint(state, d.fixedArea());
                    if (kind === "valid") {
                        record.outcome = "corrected";
                        d.notice(`Contacts corrected and verified (${record.passes} passes).`);
                        return;
                    }
                    if (kind !== "contacts")
                        throw Error(`Contact correction changed another invariant: ${JSON.stringify(record.latest)}`);
                }
                throw Error(`Contact correction did not converge within 60 extra passes: ${JSON.stringify(record.latest)}`);
            }
            catch (error) {
                record.outcome = "failed";
                record.error = error instanceof Error ? error.message : String(error);
                if (backedUp) {
                    try {
                        await d.rollback();
                        record.rollback = "restored";
                    }
                    catch (rollbackError) {
                        record.rollback = "failed";
                        record.error += `; rollback failed: ${String(rollbackError)}`;
                    }
                }
                d.fail(new Error(record.error));
            }
            finally {
                d.dispose();
                record.elapsedMs = d.now() - started;
                this.active = false;
            }
        };
        this.pending = run();
        return this.pending;
    }
}


/***/ }),

/***/ "./src/enclosure-test.ts":
/*!*******************************!*\
  !*** ./src/enclosure-test.ts ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   testEnclosure: () => (/* binding */ testEnclosure)
/* harmony export */ });
/* harmony import */ var _occupancy__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./occupancy */ "./src/occupancy.ts");

async function testEnclosure(device, buffers, counts, dispatch, configure) {
    const checks = [];
    const assert = (name, condition) => {
        checks.push({ name, passed: condition });
        if (!condition)
            throw new Error(`Enclosure fixture failed: ${name}`);
    };
    const read = async (buffer) => {
        const stage = device.createBuffer({ size: buffer.size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        const encoder = device.createCommandEncoder();
        encoder.copyBufferToBuffer(buffer, 0, stage, 0, buffer.size);
        device.queue.submit([encoder.finish()]);
        await stage.mapAsync(GPUMapMode.READ);
        const data = stage.getMappedRange().slice(0);
        stage.unmap();
        stage.destroy();
        return data;
    };
    const run = async (polygon, points, fixedArea = false, referenceArea = 400) => {
        const mem = new ArrayBuffer(buffers.membrane.size), mf = new Float32Array(mem), mu = new Uint32Array(mem);
        for (let i = 0; i < counts.membrane; i++) {
            // Dense horizontal edges also overflow the shortlists, exercising their
            // complete-polygon fallback rather than only sparse happy-path bins.
            const at = (i * polygon.length) / counts.membrane;
            const edge = Math.floor(at);
            const a = polygon[edge], b = polygon[(edge + 1) % polygon.length];
            const p = [a[0] + (b[0] - a[0]) * (at - edge), a[1] + (b[1] - a[1]) * (at - edge)];
            mu[i * 10] = i;
            mu[i * 10 + 6] = (i + 1) % counts.membrane;
            mu[i * 10 + 7] = (i + counts.membrane - 1) % counts.membrane;
            mf[i * 10 + 2] = p[0];
            mf[i * 10 + 3] = p[1];
        }
        const actin = new ArrayBuffer(buffers.actin.size), af = new Float32Array(actin), au = new Uint32Array(actin);
        for (let i = 0; i < counts.actin; i++) {
            au[i * 10] = au[i * 10 + 6] = au[i * 10 + 7] = i;
        }
        points.forEach(([x, y], i) => {
            af[i * 10 + 2] = x;
            af[i * 10 + 3] = y;
            au[i * 10 + 6] = i === 0 ? 0 : i - 1;
            au[i * 10 + 7] = i === points.length - 1 ? i : i + 1;
        });
        device.queue.writeBuffer(buffers.membrane, 0, mem);
        device.queue.writeBuffer(buffers.actin, 0, actin);
        configure(fixedArea, referenceArea);
        dispatch();
        await device.queue.onSubmittedWorkDone();
        return { actin: new Float32Array(await read(buffers.actin)), membrane: new Float32Array(await read(buffers.membrane)) };
    };
    let result = await run([
        [0, 0],
        [20, 0],
        [20, 20],
        [0, 20],
    ], [
        [25, 1],
        [26, 1],
    ]);
    let inside = (0,_occupancy__WEBPACK_IMPORTED_MODULE_0__.polygonOccupancy)(result.membrane, 10, true);
    assert("escaped filament beads are projected inside", inside(result.actin[2], result.actin[3]) && inside(result.actin[12], result.actin[13]));
    let words = new Uint32Array(result.actin.buffer);
    assert("contact preserves connectivity and finite reservoir amount", words[7] === 1 &&
        words[16] === 0 &&
        Array.from({ length: counts.actin - 2 }, (_, k) => k + 2).every((i) => words[i * 10 + 6] === i && words[i * 10 + 7] === i));
    result = await run([
        [0, 0],
        [8, 0],
        [8, 3],
        [3, 3],
        [3, 8],
        [0, 8],
    ], [
        [7, 1],
        [1, 7],
    ]);
    inside = (0,_occupancy__WEBPACK_IMPORTED_MODULE_0__.polygonOccupancy)(result.membrane, 10, true);
    const crossing = (0,_occupancy__WEBPACK_IMPORTED_MODULE_0__.polygonBondCrossing)(result.membrane);
    assert("interior endpoints cannot bridge across a concave exterior", inside(result.actin[12], result.actin[13]) && !crossing(result.actin[2], result.actin[3], result.actin[12], result.actin[13]));
    result = await run([
        [0, 0],
        [20, 0],
        [20, 20],
        [0, 20],
    ], [], true, 900);
    let area2 = 0, cx = 0, cy = 0;
    for (let i = 0; i < counts.membrane; i++) {
        const j = (i + 1) % counts.membrane;
        const ax = result.membrane[i * 10 + 2], ay = result.membrane[i * 10 + 3];
        const bx = result.membrane[j * 10 + 2], by = result.membrane[j * 10 + 3];
        const cross = ax * by - ay * bx;
        area2 += cross;
        cx += (ax + bx) * cross;
        cy += (ay + by) * cross;
    }
    assert("area closure reaches the declared reference area", Math.abs(area2 / 2 - 900) < 0.02);
    assert("area closure preserves the current geometric centroid", Math.abs(cx / (3 * area2) - 10) < 0.001 && Math.abs(cy / (3 * area2) - 10) < 0.001);
    words = new Uint32Array(result.actin.buffer);
    assert("geometry changes do not manufacture or discard G-actin", Array.from({ length: counts.actin }, (_, i) => i).every((i) => words[i * 10 + 6] === i && words[i * 10 + 7] === i));
    return checks;
}


/***/ }),

/***/ "./src/index.ts":
/*!**********************!*\
  !*** ./src/index.ts ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var lil_gui__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(/*! lil-gui */ "../../repos/cell-whole-behaviour/node_modules/lil-gui/dist/lil-gui.esm.js");
/* harmony import */ var _utils__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./utils */ "./src/utils.ts");
/* harmony import */ var _shaders_render_wgsl__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./shaders/render.wgsl */ "./src/shaders/render.wgsl");
/* harmony import */ var _shaders_simulate_wgsl__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./shaders/simulate.wgsl */ "./src/shaders/simulate.wgsl");
/* harmony import */ var _simulate__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./simulate */ "./src/simulate.ts");
/* harmony import */ var _contact_recovery__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./contact-recovery */ "./src/contact-recovery.ts");
/* harmony import */ var _shaders_includes_bindings_wgsl__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./shaders/includes/bindings.wgsl */ "./src/shaders/includes/bindings.wgsl");
/* harmony import */ var _shaders_includes_textures_wgsl__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./shaders/includes/textures.wgsl */ "./src/shaders/includes/textures.wgsl");
/* harmony import */ var _shaders_includes_buffers_wgsl__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./shaders/includes/buffers.wgsl */ "./src/shaders/includes/buffers.wgsl");
/* harmony import */ var _shaders_includes_random_wgsl__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./shaders/includes/random.wgsl */ "./src/shaders/includes/random.wgsl");
/* harmony import */ var _shaders_includes_actomyosin_wgsl__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./shaders/includes/actomyosin.wgsl */ "./src/shaders/includes/actomyosin.wgsl");
/* harmony import */ var _shaders_includes_enclosure_wgsl__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./shaders/includes/enclosure.wgsl */ "./src/shaders/includes/enclosure.wgsl");
/* harmony import */ var _render__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./render */ "./src/render.ts");
/* harmony import */ var _sprouts__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ./sprouts */ "./src/sprouts.ts");
/* harmony import */ var _telemetry__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ./telemetry */ "./src/telemetry.ts");
/* harmony import */ var _random__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ./random */ "./src/random.ts");
/* harmony import */ var _mechanics_test__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ./mechanics-test */ "./src/mechanics-test.ts");
/* harmony import */ var _enclosure_test__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ./enclosure-test */ "./src/enclosure-test.ts");
/* harmony import */ var _renewal_test__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ./renewal-test */ "./src/renewal-test.ts");
/* harmony import */ var _realtime__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ./realtime */ "./src/realtime.ts");






// Import shader includes














// Shader includes mapping
const shaderIncludes = {
    bindings: _shaders_includes_bindings_wgsl__WEBPACK_IMPORTED_MODULE_5__,
    textures: _shaders_includes_textures_wgsl__WEBPACK_IMPORTED_MODULE_6__,
    buffers: _shaders_includes_buffers_wgsl__WEBPACK_IMPORTED_MODULE_7__,
    random: _shaders_includes_random_wgsl__WEBPACK_IMPORTED_MODULE_8__,
    actomyosin: _shaders_includes_actomyosin_wgsl__WEBPACK_IMPORTED_MODULE_9__,
    enclosure: _shaders_includes_enclosure_wgsl__WEBPACK_IMPORTED_MODULE_10__,
};
// Sizes in bytes - useful for calculating buffer sizes and offsets
const size32 = 4; // size of a 32-bit float or int
// Uniform values container
const uniforms = {
    computeStepsPerFrame: 4,
    targetFPS: 60,
    simulationScale: 1.0, // texture pixels per screen (CSS) pixel; the cell scales with it in pixels, so it looks the same size on screen
    actinCount: 1 * 256 * 256, // 4000 is minimum for nice action.
    membraneCount: 6 * 256,
    stiffness: 0.5,
    foodNearbyThreshold: 0.001,
    disconnectionProbability: 0.006,
    monomerMembraneRepulsion: 0.09, // how hard monomers are pushed off the membrane: 1.0 leaves a ~8 px gap, 0.1 about 4 px
    polymerRepulsion: 0.422,
    stericSamplingRange: 2,
    actinCohesionRange: 1,
    bindProb: 0.03,
    bindLengthFloor: 2, // filaments shorter than this bind at bindProb * this (a lone monomer at bindProb); longer ones at bindProb * length
    bindLengthSaturation: 20, // filaments longer than this bind no more readily (max 64)
    actinStericForce: 0.2,
    equilibriumLineDistance: 2.0, // actin rest length in pixels; sets filament spacing now that a filament doesn't repel itself
    movementMode: 0, // Idle: polymerization only comes from the sprout sites
    membraneRestLength: 2.0 / 3.0, // with 6x the original 256 nodes at rest length 2 the cell is 2x wider in pixels, matching simulationScale
    membraneStiffness: 3.0, // how hard a stretched membrane pulls in, along its curvature
    lamellipodiumStrength: 0.15, // polymerization field emitted by the front of the membrane, where filaments also branch; 0 = off
    lamellipodiumWidth: 0.036, // fraction of the membrane, centered on the front (the right side at reset), that emits it
    lamellipodiumFieldDecay: 0.98, // per-step decay of that field
    branchProbability: 0.01, // per step, for a monomer next to a filament in the lamellipodium field at strength 1
    debranchProbability: 0.0005, // per step, for each branch to come off its mother filament
    actinBendStiffness: 4.0, // how fast an actin's director turns toward its neighbours' (Cosserat bending); 0 = floppy
    actinCosseratIterations: 8, // Cosserat passes per simulation step; more = stiffer, straightens long filaments faster
    stericSelfNeighbors: 6, // filament neighbours on each side that don't repel an actin (max 12); the rest length spaces them
    membraneFlow: 0.5, // how fast membrane slides toward stretched regions (tangential spacing equalization)
    membraneFlowIterations: 8, // tangential flow passes per simulation step
    membraneSmoothing: 0.02, // pull toward the neighbours' midpoint per step; relaxes idle protrusions and cusps
    polymerizationPatchSize: 0.02, // fraction of the membrane that polymerizes in Move East mode
    polymerizationFieldDecay: 0.95, // per-step decay of the polymerization field; lower = more local = thinner protrusions
    sproutCount: 6, // max number of short-lived polymerization sites at once
    sproutWidth: 1, // membrane nodes covered by one site
    sproutFrontBias: 0.75, // fraction of sites placed near the front, the rest anywhere in the front 30%
    sproutOnSteps: 6000, // average simulation steps a site stays on
    sproutOffSteps: 1500, // average simulation steps a site stays off
    myosinStrength: 0, // opt-in until matched comparisons establish a benefit
    myosinSpeed: 0.02,
    membraneCoupling: 0,
    substrateDrag: 4,
    cortexPolymerization: 0, // distinct optional hypothesis: a posterior actin substrate
    monomerOpacity: 0.2, // visual only: keep the explicit filaments legible
    gActinField: 1, // finite well-mixed pool plus explicit-filament containment
    areaConservation: 1, // imposed area, a 2-D volume surrogate, not measured pressure
    adaptiveFrames: 1,
    cueX: 0,
    cueY: 0,
    cueEnabled: 0,
    polarityMode: 0,
    polarityTurnRate: 0.02,
    rearTurnover: 0,
    turnoverAge: 500,
    tetherTurnover: 0,
    tetherOnRate: 0.02,
    tetherOffRate: 0.002,
    tetherRecoverySteps: 40,
    motorRearBias: 0,
    frontAlignment: 0,
    tetherLoadOff: 0.002,
    colourAge: 0,
};
// numeric uniforms can be overridden from the URL, e.g. ?bindProb=0.05&equilibriumLineDistance=2; ?run=name labels the telemetry
const urlParams = new URLSearchParams(window.location.search);
const showcase = urlParams.size === 0 || urlParams.get("demo") === "1";
if (showcase)
    Object.assign(uniforms, {
        membraneRestLength: 1 / 3,
        myosinStrength: 0.05,
        membraneCoupling: 0.05,
        gActinField: 1,
        areaConservation: 1,
        polarityMode: 1,
        rearTurnover: 0.01,
        tetherTurnover: 1,
        motorRearBias: 1,
        frontAlignment: 0.8,
        colourAge: 1,
    });
const seed = Number(urlParams.get("seed") ?? 42) >>> 0;
const initialRandom = (0,_random__WEBPACK_IMPORTED_MODULE_14__.seededRandom)(seed);
for (const [key, value] of urlParams) {
    if (key in uniforms && Number.isFinite(Number(value))) {
        uniforms[key] = Number(value);
    }
}
for (const [name, maximum] of Object.entries({
    myosinStrength: 0.2,
    myosinSpeed: 0.1,
    membraneCoupling: 0.2,
    substrateDrag: 20,
    cortexPolymerization: 0.1,
    monomerOpacity: 1,
    gActinField: 1,
    areaConservation: 1,
    polarityMode: 1,
    polarityTurnRate: 0.2,
    rearTurnover: 0.2,
    tetherTurnover: 1,
    tetherOnRate: 1,
    tetherOffRate: 0.2,
    motorRearBias: 1,
    frontAlignment: 1,
    tetherLoadOff: 0.1,
    colourAge: 1,
})) {
    const values = uniforms;
    values[name] = Math.max(0, Math.min(maximum, values[name]));
}
const DEBUGMODE = false;
const debugSize = 200;
const WORKGROUP_SIZE = 256;
async function index() {
    const isMobileDevice = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent);
    if (isMobileDevice) {
        uniforms.computeStepsPerFrame = 1;
    }
    // setup and configure WebGPU
    const device = await (0,_utils__WEBPACK_IMPORTED_MODULE_0__.requestDevice)();
    // Get the existing canvas from the DOM instead of creating a new one
    const canvas = (0,_utils__WEBPACK_IMPORTED_MODULE_0__.configureCanvas)(device, "main-canvas", {
        width: Math.round(Math.max(showcase ? 1280 : 0, window.innerWidth) * uniforms.simulationScale),
        height: Math.round(Math.max(showcase ? 960 : 0, window.innerHeight) * uniforms.simulationScale),
    });
    let time = 0;
    let paused = urlParams.has("paused");
    let manualAdvancePending = false;
    let controlsDirty = false;
    let cueVersion = 0;
    const frameBudget = new _realtime__WEBPACK_IMPORTED_MODULE_18__.FrameBudget();
    const livePerformance = new _realtime__WEBPACK_IMPORTED_MODULE_18__.LivePerformance();
    const runtimeErrors = [];
    function setPaused(value) {
        paused = value;
        document.getElementById("pause-demo").textContent = paused ? "Resume" : "Pause";
        if (!value)
            livePerformance.clearFrames();
    }
    function stopSimulation(error) {
        const text = error instanceof Error ? error.message : String(error);
        if (!runtimeErrors.includes(text))
            runtimeErrors.push(text);
        setPaused(true);
        document.getElementById("mechanical-status").textContent = `Stopped: ${text}`;
        const notice = document.getElementById("demo-notice");
        notice.hidden = false;
        notice.textContent = `Simulation paused: ${text}`;
    }
    const gpuErrors = [];
    device.addEventListener("uncapturederror", (event) => {
        gpuErrors.push(event.error.message);
        stopSimulation(`GPU error: ${event.error.message}`);
        document.getElementById("mechanical-status").textContent = `GPU error: ${event.error.message}`;
    });
    device.lost.then((info) => gpuErrors.push(`Device lost: ${info.message}`));
    const GROUP_INDEX = 0;
    const BINDINGS_BUFFER = { CANVAS: 0, CONTROLS: 1, INTERACTIONS: 2 };
    const BINDINGS_TEXTURE = {
        INDEX: 3,
        STERIC_POTENTIAL: 4,
        PARAMETER_FIELDS: 5,
    };
    const BINDINGS_AGENTS = {
        RANDOM: 6,
        MEMBRANE: 7,
        ACTIN: 8,
        CONNECTION_LOCKS: 9,
        TELEMETRY: 12,
        MECHANICAL_SNAPSHOT: 13,
        MECHANICAL_LINKS: 14,
        MECHANICAL_FORCES: 15,
    };
    // ---------------------------
    // Set up memory resources
    var actualWidth = canvas.size.width;
    var actualHeight = canvas.size.height;
    if (DEBUGMODE) {
        actualWidth = debugSize;
        actualHeight = debugSize;
    }
    const textures = (0,_utils__WEBPACK_IMPORTED_MODULE_0__.setupTextures)(device, Object.values(BINDINGS_TEXTURE), {}, {
        depthOrArrayLayers: {
            [BINDINGS_TEXTURE.STERIC_POTENTIAL]: 3,
            [BINDINGS_TEXTURE.PARAMETER_FIELDS]: 6,
            [BINDINGS_TEXTURE.INDEX]: 4,
        },
        width: actualWidth,
        height: actualHeight,
    }, {
        [BINDINGS_TEXTURE.STERIC_POTENTIAL]: "r32float",
        [BINDINGS_TEXTURE.PARAMETER_FIELDS]: "r32float",
        [BINDINGS_TEXTURE.INDEX]: "r32uint",
    });
    const TEXTURE_WORKGROUP_COUNT = [
        Math.ceil(textures.size.width / Math.sqrt(WORKGROUP_SIZE)),
        Math.ceil(textures.size.height / Math.sqrt(WORKGROUP_SIZE)),
    ];
    const BUFFER_WORKGROUP_COUNT = {
        ACTIN: Math.ceil(uniforms.actinCount / WORKGROUP_SIZE),
        MEMBRANE: Math.ceil(uniforms.membraneCount / WORKGROUP_SIZE),
    };
    const MAX_BUFFER_WORKGROUP_COUNT = Math.max(...Object.values(BUFFER_WORKGROUP_COUNT));
    // setup interactions
    const interactions = (0,_utils__WEBPACK_IMPORTED_MODULE_0__.setupInteractions)(device, canvas.context.canvas, textures.size);
    const canvas_buffers = {
        [BINDINGS_BUFFER.CANVAS]: textures.canvas.buffer,
        [BINDINGS_BUFFER.CONTROLS]: interactions.controls.buffer,
        [BINDINGS_BUFFER.INTERACTIONS]: interactions.interactions.buffer,
    };
    // Function to write the uniforms object into the ArrayBuffer according to WGSL struct layout
    const controlsDataView = new DataView(interactions.controls.data);
    const canvasView = new DataView(textures.canvas.data.buffer);
    const writeUniforms = () => {
        // Write canvas size
        canvasView.setInt32(0, actualWidth, true);
        canvasView.setInt32(4, actualHeight, true);
        // Canvas.key is vec2<u32>, aligned to byte 16. UI changes do not reseed.
        canvasView.setUint32(16, seed, true);
        canvasView.setUint32(20, seed ^ 0x9e3779b9, true);
        // Write controls with adjusted offsets:
        controlsDataView.setUint32(0, uniforms.membraneCount, true);
        controlsDataView.setUint32(4, uniforms.actinCount, true);
        controlsDataView.setFloat32(8, uniforms.stiffness, true);
        controlsDataView.setFloat32(12, uniforms.foodNearbyThreshold, true);
        controlsDataView.setFloat32(16, uniforms.disconnectionProbability, true);
        controlsDataView.setFloat32(20, uniforms.polymerRepulsion, true);
        controlsDataView.setInt32(24, uniforms.stericSamplingRange, true);
        controlsDataView.setInt32(28, uniforms.actinCohesionRange, true);
        controlsDataView.setFloat32(32, uniforms.bindProb, true);
        controlsDataView.setUint32(36, uniforms.bindLengthSaturation, true);
        controlsDataView.setUint32(48, uniforms.bindLengthFloor, true);
        controlsDataView.setFloat32(40, uniforms.actinStericForce, true);
        controlsDataView.setFloat32(44, uniforms.equilibriumLineDistance, true);
        controlsDataView.setFloat32(56, uniforms.monomerMembraneRepulsion, true);
        controlsDataView.setUint32(52, uniforms.movementMode, true);
        controlsDataView.setFloat32(60, uniforms.membraneStiffness, true);
        controlsDataView.setFloat32(72, uniforms.polymerizationPatchSize, true);
        controlsDataView.setFloat32(76, uniforms.membraneRestLength, true);
        controlsDataView.setFloat32(208, uniforms.membraneSmoothing, true);
        controlsDataView.setFloat32(216, uniforms.polymerizationFieldDecay, true);
        controlsDataView.setFloat32(220, uniforms.membraneFlow, true);
        controlsDataView.setFloat32(224, uniforms.lamellipodiumStrength, true);
        controlsDataView.setFloat32(228, uniforms.lamellipodiumWidth, true);
        controlsDataView.setFloat32(232, uniforms.lamellipodiumFieldDecay, true);
        controlsDataView.setFloat32(236, uniforms.branchProbability, true);
        controlsDataView.setFloat32(240, uniforms.debranchProbability, true);
        controlsDataView.setFloat32(244, uniforms.actinBendStiffness, true);
        controlsDataView.setUint32(248, uniforms.stericSelfNeighbors, true);
        controlsDataView.setFloat32(252, uniforms.myosinStrength, true);
        controlsDataView.setFloat32(256, uniforms.myosinSpeed, true);
        controlsDataView.setFloat32(260, uniforms.membraneCoupling, true);
        controlsDataView.setFloat32(264, uniforms.substrateDrag, true);
        controlsDataView.setFloat32(268, uniforms.cortexPolymerization, true);
        controlsDataView.setFloat32(64, uniforms.monomerOpacity, true);
        controlsDataView.setUint32(68, uniforms.gActinField ? 1 : 0, true);
        controlsDataView.setFloat32(212, uniforms.areaConservation, true);
        controlsDataView.setFloat32(272, uniforms.cueX, true);
        controlsDataView.setFloat32(276, uniforms.cueY, true);
        controlsDataView.setUint32(280, uniforms.cueEnabled ? 1 : 0, true);
        controlsDataView.setUint32(284, cueVersion, true);
        controlsDataView.setUint32(288, uniforms.polarityMode ? 1 : 0, true);
        controlsDataView.setFloat32(292, uniforms.polarityTurnRate, true);
        controlsDataView.setFloat32(296, uniforms.rearTurnover, true);
        controlsDataView.setFloat32(300, Math.max(1, uniforms.turnoverAge), true);
        controlsDataView.setUint32(304, uniforms.tetherTurnover ? 1 : 0, true);
        controlsDataView.setFloat32(308, uniforms.tetherOnRate, true);
        controlsDataView.setFloat32(312, uniforms.tetherOffRate, true);
        controlsDataView.setUint32(316, Math.max(0, uniforms.tetherRecoverySteps), true);
        controlsDataView.setFloat32(320, uniforms.motorRearBias, true);
        controlsDataView.setFloat32(324, uniforms.frontAlignment, true);
        controlsDataView.setFloat32(328, uniforms.tetherLoadOff, true);
        controlsDataView.setUint32(332, uniforms.colourAge ? 1 : 0, true);
        device.queue.writeBuffer(interactions.controls.buffer, 0, interactions.controls.data);
        device.queue.writeBuffer(textures.canvas.buffer, 0, textures.canvas.data);
    };
    writeUniforms();
    // setup agents
    const randomBufferSize = Math.max(textures.size.width * textures.size.height, uniforms.actinCount + uniforms.membraneCount + 256);
    // initialize random buffer
    const randomData = (0,_utils__WEBPACK_IMPORTED_MODULE_0__.getRandomValues)(randomBufferSize, initialRandom);
    const numFloats = 10; // Segment struct size in 32-bit words
    const agent_buffers = {
        [BINDINGS_AGENTS.MECHANICAL_SNAPSHOT]: device.createBuffer({
            size: 32 * (uniforms.actinCount + uniforms.membraneCount + 2),
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
        }),
        [BINDINGS_AGENTS.MECHANICAL_LINKS]: device.createBuffer({
            size: 32 * (256 + uniforms.membraneCount),
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
        }),
        [BINDINGS_AGENTS.MECHANICAL_FORCES]: device.createBuffer({
            // Prefix: physical force accumulators. Tail: conservative membrane-edge
            // row shortlists; exact tests fall back to all edges on overflow.
            size: 8 * (uniforms.actinCount + uniforms.membraneCount + Math.ceil(actualHeight / 4) * 257),
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
        }),
        [BINDINGS_AGENTS.RANDOM]: device.createBuffer({
            label: "Random Buffer",
            size: randomData.byteLength,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
        }),
        [BINDINGS_AGENTS.ACTIN]: device.createBuffer({
            size: size32 * numFloats * uniforms.actinCount,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
        }),
        [BINDINGS_AGENTS.MEMBRANE]: device.createBuffer({
            size: size32 * numFloats * uniforms.membraneCount,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
        }),
        [BINDINGS_AGENTS.CONNECTION_LOCKS]: device.createBuffer({
            label: "Actin Connection Locks Buffer",
            size: size32 * uniforms.actinCount,
            usage: GPUBufferUsage.STORAGE,
        }),
    };
    const telemetry = new _telemetry__WEBPACK_IMPORTED_MODULE_13__.ActinTelemetry(device, agent_buffers[BINDINGS_AGENTS.ACTIN], uniforms.actinCount, agent_buffers[BINDINGS_AGENTS.MEMBRANE], uniforms.membraneCount, uniforms.membraneRestLength, urlParams.get("run") ?? "default", 30, !!uniforms.gActinField);
    telemetry.onSample = (s) => {
        renderModule.setCellBounds(s.cell.left, s.cell.right, s.cell.top, s.cell.bottom);
        if (recovery.active || s.diagnosticKind === "contact-recheck")
            return;
        if (uniforms.gActinField && (0,_contact_recovery__WEBPACK_IMPORTED_MODULE_4__.classifyCheckpoint)(s, !!uniforms.areaConservation) === "contacts") {
            void recovery.request(s);
            return;
        }
        const invalid = (uniforms.gActinField && (0,_contact_recovery__WEBPACK_IMPORTED_MODULE_4__.classifyCheckpoint)(s, !!uniforms.areaConservation) === "fatal") ||
            s.actinBalanceError ||
            s.brokenLinks ||
            s.cycles ||
            (uniforms.gActinField && (s.insidePolymerBeads !== s.inPolymer || s.crossingFilamentBonds)) ||
            (uniforms.areaConservation && Math.abs(s.cell.area - 1) > 0.001) ||
            !Number.isFinite(s.cell.centroidX);
        if (invalid)
            stopSimulation(`Numerical check failed at step ${s.step}: ${JSON.stringify({
                mass: s.actinBalanceError,
                insideF: s.insidePolymerBeads,
                totalF: s.inPolymer,
                crossings: s.crossingFilamentBonds,
                brokenLinks: s.brokenLinks,
                cycles: s.cycles,
                area: s.cell.area,
                centroidX: s.cell.centroidX,
            })}; reset to replay.`);
    };
    let contactBackup = null;
    async function readActin() {
        const source = agent_buffers[BINDINGS_AGENTS.ACTIN];
        const stage = device.createBuffer({ size: source.size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        try {
            const encoder = device.createCommandEncoder();
            encoder.copyBufferToBuffer(source, 0, stage, 0, source.size);
            device.queue.submit([encoder.finish()]);
            await stage.mapAsync(GPUMapMode.READ);
            return stage.getMappedRange().slice(0);
        }
        finally {
            stage.destroy();
        }
    }
    const recovery = new _contact_recovery__WEBPACK_IMPORTED_MODULE_4__.ContactRecovery({
        inspect: async () => {
            await device.queue.onSubmittedWorkDone();
            await telemetry.update(time, frameNr, uniforms.equilibriumLineDistance, true, true);
            if (gpuErrors.length)
                throw Error(gpuErrors.join("\n"));
            return telemetry.history.at(-1);
        },
        begin: async () => {
            contactBackup = await readActin();
        },
        repair: async (iterations) => {
            (0,_simulate__WEBPACK_IMPORTED_MODULE_3__.runContactRepair)(device, simPipelines, bindGroupSimulate, BUFFER_WORKGROUP_COUNT, canvas.canvas.height, iterations);
            const current = await readActin(), before = new Float32Array(contactBackup), after = new Float32Array(current);
            const bu = new Uint32Array(contactBackup), au = new Uint32Array(current);
            let maximum = 0;
            for (let i = 0; i < after.length; i += 10) {
                for (let j = 0; j < 10; j++)
                    if (j !== 2 && j !== 3 && bu[i + j] !== au[i + j])
                        throw Error("Contact repair changed actin metadata");
                const displacement = Math.hypot(after[i + 2] - before[i + 2], after[i + 3] - before[i + 3]);
                if (!Number.isFinite(displacement))
                    throw Error("Non-finite contact correction");
                maximum = Math.max(maximum, displacement);
            }
            return maximum;
        },
        rollback: async () => {
            if (contactBackup)
                device.queue.writeBuffer(agent_buffers[BINDINGS_AGENTS.ACTIN], 0, contactBackup);
            await device.queue.onSubmittedWorkDone();
        },
        dispose: () => {
            contactBackup = null;
        },
        fixedArea: () => !!uniforms.areaConservation,
        maxDisplacement: () => 8,
        now: () => performance.now(),
        notice: (message) => {
            document.getElementById("mechanical-status").textContent = message;
        },
        fail: stopSimulation,
    });
    agent_buffers[BINDINGS_AGENTS.TELEMETRY] = telemetry.counterBuffer;
    device.queue.writeBuffer(agent_buffers[BINDINGS_AGENTS.RANDOM], /*offset=*/ 0, /*data=*/ randomData);
    // ---------------------------
    // Overall memory layout
    const visibility = GPUShaderStage.COMPUTE | GPUShaderStage.FRAGMENT;
    // This layout is for shared resources between simulation and rendering
    const sharedLayoutEntries = [
        ...Object.values(BINDINGS_BUFFER).map((binding) => ({
            binding: binding,
            visibility: GPUShaderStage.COMPUTE | GPUShaderStage.FRAGMENT,
            buffer: { type: "uniform" },
        })),
        ...Object.values(BINDINGS_TEXTURE).map((binding) => ({
            binding: binding,
            visibility: GPUShaderStage.COMPUTE | GPUShaderStage.FRAGMENT,
            storageTexture: textures.bindingLayout[binding],
        })),
    ];
    const sharedBindGroupEntries = [
        ...Object.values(BINDINGS_TEXTURE).map((binding) => ({
            binding,
            resource: textures.textures[binding].createView(),
        })),
        ...Object.values(BINDINGS_BUFFER).map((binding) => ({
            binding,
            resource: { buffer: canvas_buffers[binding] },
        })),
    ];
    const bindGroupLayoutSimulate = device.createBindGroupLayout({
        label: "bindGroupLayoutSimulate",
        entries: [
            ...sharedLayoutEntries,
            ...Object.values(BINDINGS_AGENTS).map((binding) => ({
                binding: binding,
                visibility: visibility,
                buffer: { type: "storage" },
            })),
        ],
    });
    const bindGroupSimulate = device.createBindGroup({
        label: `Bind Group`,
        layout: bindGroupLayoutSimulate,
        entries: [
            ...sharedBindGroupEntries,
            ...Object.values(BINDINGS_AGENTS).map((binding) => ({
                binding,
                resource: { buffer: agent_buffers[binding] },
            })),
        ],
    });
    const pipelineLayoutSimulate = device.createPipelineLayout({
        label: "pipelineLayout",
        bindGroupLayouts: [bindGroupLayoutSimulate],
    });
    function lineConstraintFunction(pass) {
        pass.setPipeline(simPipelines.orientationUpdate);
        pass.dispatchWorkgroups(MAX_BUFFER_WORKGROUP_COUNT);
        pass.setPipeline(simPipelines.cosseratUpdate);
        for (let i = 0; i < uniforms.actinCosseratIterations; i++) {
            pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.ACTIN);
        }
        pass.setPipeline(simPipelines.lineConstraint);
        pass.dispatchWorkgroups(MAX_BUFFER_WORKGROUP_COUNT);
        pass.setPipeline(simPipelines.membraneTangentialFlow);
        for (let i = 0; i < uniforms.membraneFlowIterations; i++) {
            pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.MEMBRANE);
        }
    }
    // ---------------------------
    // Set up code instructions
    const module = await (0,_utils__WEBPACK_IMPORTED_MODULE_0__.createShader)(device, _shaders_simulate_wgsl__WEBPACK_IMPORTED_MODULE_2__, shaderIncludes);
    const simPipelines = (0,_simulate__WEBPACK_IMPORTED_MODULE_3__.createSimulationPipelines)(device, module, pipelineLayoutSimulate);
    // ---------------------------
    // RUN the reset shader function
    const reset = () => {
        writeUniforms();
        device.queue.writeBuffer(agent_buffers[BINDINGS_AGENTS.MECHANICAL_LINKS], 0, new Uint32Array(8 * (256 + uniforms.membraneCount)));
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginComputePass();
        pass.setBindGroup(GROUP_INDEX, bindGroupSimulate);
        pass.setPipeline(simPipelines.resetActin);
        pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.ACTIN);
        pass.setPipeline(simPipelines.resetMembrane);
        pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.MEMBRANE);
        pass.end();
        device.queue.submit([encoder.finish()]);
        if (uniforms.gActinField || uniforms.areaConservation)
            (0,_simulate__WEBPACK_IMPORTED_MODULE_3__.runEnclosure)(device, simPipelines, bindGroupSimulate, BUFFER_WORKGROUP_COUNT, actualHeight);
        telemetry.reset();
    };
    reset();
    const renderShader = await (0,_utils__WEBPACK_IMPORTED_MODULE_0__.createShader)(device, _shaders_render_wgsl__WEBPACK_IMPORTED_MODULE_1__, shaderIncludes);
    const renderModule = new _render__WEBPACK_IMPORTED_MODULE_11__.RenderModule(device, canvas.format, { width: actualWidth, height: actualHeight }, renderShader, textures, sharedLayoutEntries, sharedBindGroupEntries, { buffer: agent_buffers[BINDINGS_AGENTS.MECHANICAL_SNAPSHOT], offset: 32 * (uniforms.actinCount + uniforms.membraneCount), size: 32 });
    for (const [key, parameter, low, high] of [
        ["mode", "microscope", 0, 1],
        ["zoom", "viewZoom", 1, 6],
        ["focus", "focus", -1, 1],
        ["contrast", "opticalContrast", 0.2, 2.5],
    ]) {
        if (urlParams.has(parameter)) {
            const value = Number(urlParams.get(parameter));
            if (Number.isFinite(value))
                renderModule.view[key] = Math.max(low, Math.min(high, value));
        }
    }
    renderModule.view.mode = renderModule.view.mode ? 1 : 0;
    renderModule.view.autoFit = !urlParams.has("viewZoom");
    const initialRadius = (uniforms.membraneCount * uniforms.membraneRestLength) / (2 * Math.PI);
    renderModule.setCellBounds(actualWidth / 2 - initialRadius, actualWidth / 2 + initialRadius, actualHeight / 2 - initialRadius, actualHeight / 2 + initialRadius);
    renderModule.fitImmediately();
    // Show the initial soluble compartment even when opened paused. This writes
    // only the visualization mask, not reaction/steric fields or physical state.
    if (uniforms.gActinField) {
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginComputePass();
        pass.setBindGroup(0, bindGroupSimulate);
        pass.setPipeline(simPipelines.drawReservoir);
        pass.dispatchWorkgroups(...TEXTURE_WORKGROUP_COUNT);
        pass.end();
        device.queue.submit([encoder.finish()]);
        renderModule.render(canvas.context);
    }
    var frameNr = 0;
    const sprouts = new _sprouts__WEBPACK_IMPORTED_MODULE_12__.SproutScheduler(uniforms.sproutOnSteps + uniforms.sproutOffSteps, (0,_random__WEBPACK_IMPORTED_MODULE_14__.seededRandom)(seed ^ 0xa341316c));
    const sproutSites = new Float32Array(interactions.controls.data, 80, 4 * _sprouts__WEBPACK_IMPORTED_MODULE_12__.MAX_SPROUT_SITES);
    // RUN the sim compute function and render pixels
    async function timestep(stepCount = uniforms.computeStepsPerFrame) {
        if (recovery.active)
            return;
        time++;
        if (controlsDirty) {
            writeUniforms();
            controlsDirty = false;
        }
        device.queue.writeBuffer(interactions.interactions.buffer, 0, interactions.interactions.data);
        for (let i = 0; i < stepCount; i++) {
            sprouts.update(frameNr, uniforms, sproutSites);
            device.queue.writeBuffer(interactions.controls.buffer, 80, sproutSites);
            (0,_simulate__WEBPACK_IMPORTED_MODULE_3__.runSimulationStep)(device, simPipelines, bindGroupSimulate, BUFFER_WORKGROUP_COUNT, TEXTURE_WORKGROUP_COUNT, lineConstraintFunction, frameNr, i === stepCount - 1, !!(uniforms.gActinField || uniforms.areaConservation), !!uniforms.polarityMode);
            frameNr++;
        }
        renderModule.render(canvas.context);
        if (uniforms.cueEnabled)
            displayCue();
        telemetry.snapshot(time, canvas.canvas);
        if (!paused)
            telemetry.update(time, frameNr, uniforms.equilibriumLineDistance).catch(stopSimulation);
        if (time % 30 === 0)
            mechanicalSummary()
                .then(({ motors, tethers }) => {
                const status = document.getElementById("mechanical-status");
                if (status)
                    status.textContent = `Seed ${seed} · ${motors} motor links · ${tethers} tethers · cortex ${uniforms.cortexPolymerization > 0 ? "on" : "off"}`;
            })
                .catch(stopSimulation);
    }
    async function mechanicalSummary() {
        const buffer = agent_buffers[BINDINGS_AGENTS.MECHANICAL_LINKS];
        const staging = device.createBuffer({ size: buffer.size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        const encoder = device.createCommandEncoder();
        encoder.copyBufferToBuffer(buffer, 0, staging, 0, buffer.size);
        device.queue.submit([encoder.finish()]);
        await staging.mapAsync(GPUMapMode.READ);
        const words = new Uint32Array(staging.getMappedRange());
        let motors = 0, tethers = 0, posteriorTethers = 0;
        for (let i = 0; i < words.length / 8; i++) {
            if (words[i * 8]) {
                if (i < 256)
                    motors++;
                else {
                    tethers++;
                    const arc = (i - 256) / uniforms.membraneCount;
                    if (arc > 0.25 && arc < 0.75)
                        posteriorTethers++;
                }
            }
        }
        staging.unmap();
        staging.destroy();
        return { motors, tethers, posteriorTethers };
    }
    const cueMarker = document.getElementById("cue-marker");
    function displayCue() {
        cueMarker.hidden = !uniforms.cueEnabled;
        const rect = canvas.canvas.getBoundingClientRect();
        const point = renderModule.worldToScreen(uniforms.cueX, uniforms.cueY);
        cueMarker.style.left = `${rect.left + (point.x / actualWidth) * rect.width}px`;
        cueMarker.style.top = `${rect.top + (point.y / actualHeight) * rect.height}px`;
        document.getElementById("cue-status").textContent = uniforms.polarityMode
            ? "Persistent heading · drag to set a new direction · Esc faces right"
            : uniforms.cueEnabled
                ? "Polarity cue active · drag to move · Esc to clear"
                : "Click or drag the canvas to move the active edge";
    }
    function setCue(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y))
            throw new Error("Cue coordinates must be finite");
        uniforms.cueX = Math.max(0, Math.min(actualWidth, x));
        uniforms.cueY = Math.max(0, Math.min(actualHeight, y));
        uniforms.cueEnabled = 1;
        cueVersion++;
        controlsDirty = true;
        livePerformance.input();
        displayCue();
    }
    function clearCue() {
        uniforms.cueEnabled = 0;
        cueVersion++;
        controlsDirty = true;
        livePerformance.input();
        displayCue();
    }
    async function cueState() {
        const staging = device.createBuffer({ size: 32, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        try {
            const encoder = device.createCommandEncoder();
            encoder.copyBufferToBuffer(agent_buffers[BINDINGS_AGENTS.MECHANICAL_SNAPSHOT], 32 * (uniforms.actinCount + uniforms.membraneCount + 1), staging, 0, 32);
            device.queue.submit([encoder.finish()]);
            await staging.mapAsync(GPUMapMode.READ);
            const data = staging.getMappedRange(), u = new Uint32Array(data), f = new Float32Array(data);
            return { index: u[4], version: u[5], x: f[0], y: f[1], axisX: f[2], axisY: f[3], enabled: !!uniforms.cueEnabled, step: frameNr };
        }
        finally {
            if (staging.mapState === "mapped")
                staging.unmap();
            staging.destroy();
        }
    }
    canvas.canvas.style.touchAction = "none";
    let dragging = false;
    const pointCue = (e) => {
        const rect = canvas.canvas.getBoundingClientRect();
        const point = renderModule.screenToWorld(((e.clientX - rect.left) / rect.width) * actualWidth, ((e.clientY - rect.top) / rect.height) * actualHeight);
        setCue(point.x, point.y);
    };
    canvas.canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0)
            return;
        dragging = true;
        canvas.canvas.setPointerCapture(e.pointerId);
        pointCue(e);
    });
    canvas.canvas.addEventListener("pointermove", (e) => {
        if (dragging)
            pointCue(e);
    });
    canvas.canvas.addEventListener("pointerup", () => {
        dragging = false;
    });
    canvas.canvas.addEventListener("pointercancel", () => {
        dragging = false;
    });
    canvas.canvas.addEventListener("lostpointercapture", () => {
        dragging = false;
    });
    window.addEventListener("resize", () => {
        renderModule.fitImmediately();
        updateView();
    });
    displayCue();
    function updateView() {
        document.body.dataset.view = renderModule.view.mode ? "microscope" : "diagnostic";
        document.getElementById("demo-title").textContent = renderModule.view.mode ? "Cell · transmitted light" : "Explicit filaments · diagnostics";
        document.getElementById("view-zoom-value").textContent = `${renderModule.view.zoom.toFixed(1)}×`;
        renderModule.render(canvas.context);
        displayCue();
    }
    const viewSelect = document.getElementById("view-mode");
    viewSelect.value = String(renderModule.view.mode);
    viewSelect.addEventListener("change", () => {
        renderModule.view.mode = Number(viewSelect.value);
        updateView();
    });
    for (const [id, key] of [
        ["view-zoom", "zoom"],
        ["view-focus", "focus"],
        ["view-contrast", "contrast"],
    ]) {
        const input = document.getElementById(id);
        input.value = String(renderModule.view[key]);
        input.addEventListener("input", () => {
            renderModule.view[key] = Number(input.value);
            if (key === "zoom")
                renderModule.view.autoFit = false;
            updateView();
        });
    }
    document.getElementById("follow-cell").addEventListener("change", (e) => {
        renderModule.view.follow = e.target.checked;
        updateView();
    });
    updateView();
    const settingsPanel = document.getElementById("demo-panel");
    const settingsButton = document.getElementById("toggle-settings");
    function setSettings(open) {
        settingsPanel.hidden = !open;
        settingsButton.setAttribute("aria-expanded", String(open));
        document.body.dataset.settings = open ? "open" : "closed";
        if (open)
            document.getElementById("close-settings").focus();
        else
            settingsButton.focus();
    }
    settingsButton.addEventListener("click", () => setSettings(settingsPanel.hidden));
    document.getElementById("close-settings").addEventListener("click", () => setSettings(false));
    document.getElementById("fit-cell").addEventListener("click", () => {
        renderModule.view.autoFit = true;
        renderModule.view.follow = true;
        renderModule.fitImmediately();
        updateView();
    });
    document.getElementById("restore-demo").addEventListener("click", () => {
        location.href = location.pathname + "?demo=1";
    });
    settingsPanel.append(document.getElementById("diagnostics"));
    settingsPanel.append(document.getElementById("fpsCounter"));
    window.filamentDemo = {
        seed,
        uniforms,
        gpuErrors,
        runtimeErrors,
        contactRecovery: recovery,
        view: renderModule.view,
        redraw: updateView,
        screenToWorld: (x, y) => renderModule.screenToWorld(x, y),
        setCue,
        clearCue,
        cueState,
        get paused() {
            return paused;
        },
        get step() {
            return frameNr;
        },
        performanceSnapshot: () => ({ ...livePerformance.snapshot(), diagnostics: { ...telemetry.timings } }),
        pause: () => {
            setPaused(true);
        },
        play: () => {
            setPaused(false);
        },
        async advance(steps) {
            if (!paused || recovery.active || manualAdvancePending || !Number.isInteger(steps) || steps < 0 || steps > 2000)
                throw new Error("Pause and request one batch of 0–2000 whole steps");
            manualAdvancePending = true;
            try {
                await device.queue.onSubmittedWorkDone();
                for (let remaining = steps; remaining > 0;) {
                    await recovery.wait();
                    if (runtimeErrors.length)
                        throw new Error(runtimeErrors.join("\n"));
                    const batch = Math.min(20, remaining);
                    await timestep(batch);
                    remaining -= batch;
                    await device.queue.onSubmittedWorkDone();
                    if (gpuErrors.length)
                        throw new Error(gpuErrors.join("\n"));
                }
                await telemetry.update(time, frameNr, uniforms.equilibriumLineDistance, true);
                await recovery.wait();
                if (runtimeErrors.length)
                    throw new Error(runtimeErrors.join("\n"));
                updateView();
                document.getElementById("fpsCounter").textContent = `Paused · step ${frameNr}`;
                return { stats: telemetry.history.at(-1), links: await mechanicalSummary(), gpuErrors };
            }
            finally {
                manualAdvancePending = false;
            }
        },
    };
    if (urlParams.has("mechanicsTest")) {
        window.filamentDemo.testRenewal = () => {
            if (!paused)
                throw Error("Pause before destructive renewal fixtures");
            return (0,_renewal_test__WEBPACK_IMPORTED_MODULE_17__.testRenewal)(device, {
                actin: agent_buffers[BINDINGS_AGENTS.ACTIN],
                membrane: agent_buffers[BINDINGS_AGENTS.MEMBRANE],
                links: agent_buffers[BINDINGS_AGENTS.MECHANICAL_LINKS],
                snapshot: agent_buffers[BINDINGS_AGENTS.MECHANICAL_SNAPSHOT],
            }, { actin: uniforms.actinCount, membrane: uniforms.membraneCount }, (values) => {
                Object.assign(uniforms, values);
                writeUniforms();
            }, (kind, repeats = 1) => {
                const encoder = device.createCommandEncoder(), pass = encoder.beginComputePass();
                pass.setBindGroup(0, bindGroupSimulate);
                if (kind === "polarity") {
                    pass.setPipeline(simPipelines.measureEnclosure);
                    pass.dispatchWorkgroups(1);
                    pass.setPipeline(simPipelines.resolveCue);
                    pass.dispatchWorkgroups(1);
                }
                else if (kind === "turnover") {
                    pass.setPipeline(simPipelines.unbindMinPole);
                    pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.ACTIN);
                }
                else if (kind === "motor") {
                    pass.setPipeline(simPipelines.snapshotMechanics);
                    pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.ACTIN + BUFFER_WORKGROUP_COUNT.MEMBRANE);
                    pass.setPipeline(simPipelines.motorLinks);
                    pass.dispatchWorkgroups(1);
                    pass.setPipeline(simPipelines.applyMechanicalForces);
                    pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.ACTIN + BUFFER_WORKGROUP_COUNT.MEMBRANE);
                }
                else {
                    pass.setPipeline(simPipelines.actinesToTextures);
                    pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.ACTIN);
                    pass.setPipeline(simPipelines.snapshotMechanics);
                    pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.ACTIN + BUFFER_WORKGROUP_COUNT.MEMBRANE);
                    pass.setPipeline(simPipelines.membraneTethers);
                    for (let i = 0; i < repeats; i++)
                        pass.dispatchWorkgroups(BUFFER_WORKGROUP_COUNT.MEMBRANE);
                }
                pass.end();
                device.queue.submit([encoder.finish()]);
            });
        };
        window.filamentDemo.testEnclosure = () => {
            if (!paused)
                throw new Error("Pause before running destructive enclosure fixtures");
            return (0,_enclosure_test__WEBPACK_IMPORTED_MODULE_16__.testEnclosure)(device, { actin: agent_buffers[BINDINGS_AGENTS.ACTIN], membrane: agent_buffers[BINDINGS_AGENTS.MEMBRANE] }, { actin: uniforms.actinCount, membrane: uniforms.membraneCount }, () => (0,_simulate__WEBPACK_IMPORTED_MODULE_3__.runEnclosure)(device, simPipelines, bindGroupSimulate, BUFFER_WORKGROUP_COUNT, actualHeight), (fixedArea, area) => {
                uniforms.gActinField = 1;
                uniforms.areaConservation = fixedArea ? 1 : 0;
                uniforms.membraneRestLength = Math.sqrt(4 * Math.PI * area) / uniforms.membraneCount;
                writeUniforms();
            });
        };
        window.filamentDemo.testMechanics = () => {
            if (!paused)
                throw new Error("Pause before running destructive mechanical fixtures");
            return (0,_mechanics_test__WEBPACK_IMPORTED_MODULE_15__.testMechanics)(device, {
                actin: agent_buffers[BINDINGS_AGENTS.ACTIN],
                membrane: agent_buffers[BINDINGS_AGENTS.MEMBRANE],
                links: agent_buffers[BINDINGS_AGENTS.MECHANICAL_LINKS],
                forces: agent_buffers[BINDINGS_AGENTS.MECHANICAL_FORCES],
            }, { actin: uniforms.actinCount, membrane: uniforms.membraneCount }, () => {
                const encoder = device.createCommandEncoder();
                const pass = encoder.beginComputePass();
                pass.setBindGroup(0, bindGroupSimulate);
                const count = Math.ceil((uniforms.actinCount + uniforms.membraneCount) / WORKGROUP_SIZE);
                for (const [pipeline, groups] of [
                    [simPipelines.resolveCue, 1],
                    [simPipelines.snapshotMechanics, count],
                    [simPipelines.motorLinks, 1],
                    [simPipelines.membraneTethers, BUFFER_WORKGROUP_COUNT.MEMBRANE],
                    [simPipelines.applyMechanicalForces, count],
                ]) {
                    pass.setPipeline(pipeline);
                    pass.dispatchWorkgroups(groups);
                }
                pass.end();
                device.queue.submit([encoder.finish()]);
            }, (strength, coupling, drag) => {
                uniforms.myosinStrength = strength;
                uniforms.membraneCoupling = coupling;
                uniforms.substrateDrag = drag;
                uniforms.cueEnabled = 0;
                writeUniforms();
            });
        };
    }
    const pauseButton = document.getElementById("pause-demo");
    pauseButton.textContent = paused ? "Resume" : "Pause";
    pauseButton.addEventListener("click", () => {
        setPaused(!paused);
    });
    document.getElementById("reset-demo").addEventListener("click", () => location.reload());
    document.getElementById("clear-cue").addEventListener("click", clearCue);
    const stepButton = document.getElementById("step-demo");
    async function singleStep() {
        if (stepButton.disabled)
            return;
        stepButton.disabled = true;
        setPaused(true);
        try {
            await window.filamentDemo.advance(1);
        }
        catch (error) {
            stopSimulation(error);
        }
        finally {
            stepButton.disabled = false;
        }
    }
    stepButton.addEventListener("click", singleStep);
    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !settingsPanel.hidden) {
            setSettings(false);
            return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey)
            return;
        if (event.target?.closest("input,select,textarea,button,[contenteditable=true]") || event.repeat)
            return;
        if (event.code === "Space") {
            event.preventDefault();
            setPaused(!paused);
        }
        else if (event.key.toLowerCase() === "n") {
            event.preventDefault();
            void singleStep();
        }
        else if (event.key === "Escape") {
            clearCue();
        }
        else if (event.key.toLowerCase() === "r") {
            location.reload();
        }
    });
    for (const key of ["lamellipodiumStrength", "myosinStrength", "membraneCoupling"]) {
        const slider = document.getElementById(`live-${key}`);
        const value = document.getElementById(`value-${key}`);
        slider.value = String(uniforms[key]);
        value.textContent = uniforms[key].toFixed(key === "lamellipodiumStrength" ? 2 : 3);
        slider.addEventListener("input", () => {
            uniforms[key] = Number(slider.value);
            value.textContent = uniforms[key].toFixed(key === "lamellipodiumStrength" ? 2 : 3);
            controlsDirty = true;
            livePerformance.input();
        });
    }
    const adaptive = document.getElementById("adaptive-frames");
    adaptive.checked = !!uniforms.adaptiveFrames;
    adaptive.addEventListener("change", () => {
        uniforms.adaptiveFrames = adaptive.checked ? 1 : 0;
        livePerformance.input();
    });
    const cellSize = document.getElementById("cell-size");
    const compactLink = document.getElementById("compact-demo");
    const compactUrl = new URL(compactLink.href);
    compactUrl.searchParams.set("seed", String(seed));
    compactLink.href = compactUrl.toString();
    const renewalLink = document.getElementById("renewal-demo");
    const renewalUrl = new URL(renewalLink.href);
    renewalUrl.searchParams.set("seed", String(seed));
    renewalLink.href = renewalUrl.toString();
    const selectedSize = String(uniforms.membraneRestLength);
    if (![...cellSize.options].some((option) => option.value === selectedSize)) {
        cellSize.add(new Option(`${Math.round(150 * uniforms.membraneRestLength)}% (custom)`, selectedSize));
    }
    cellSize.value = selectedSize;
    cellSize.addEventListener("change", () => {
        const next = new URL(location.href);
        next.searchParams.set("membraneRestLength", cellSize.value);
        location.href = next.toString();
    });
    for (const name of ["gActinField", "areaConservation"]) {
        const checkbox = document.getElementById(name);
        checkbox.checked = uniforms[name] > 0;
        checkbox.addEventListener("change", () => {
            const next = new URL(location.href);
            next.searchParams.set(name, checkbox.checked ? "1" : "0");
            location.href = next.toString();
        });
    }
    const cortexToggle = document.getElementById("cortex-toggle");
    cortexToggle.checked = uniforms.cortexPolymerization > 0;
    cortexToggle.addEventListener("change", () => {
        const next = new URL(location.href);
        next.searchParams.set("cortexPolymerization", cortexToggle.checked ? "0.03" : "0");
        location.href = next.toString();
    });
    document.getElementById("mechanical-status").textContent = `Seed ${seed} · motor ${uniforms.myosinStrength} · coupling ${uniforms.membraneCoupling}`;
    document.getElementById("enclosure-status").textContent =
        `G-actin: ${uniforms.gActinField ? "conserved, well-mixed pool" : "legacy particles"} · area: ${uniforms.areaConservation ? "constrained" : "free"}`;
    for (const anchor of document.querySelectorAll("[data-case]")) {
        const next = new URL(anchor.href);
        next.searchParams.set("seed", String(seed));
        next.searchParams.set("cortexPolymerization", String(uniforms.cortexPolymerization));
        next.searchParams.set("membraneRestLength", String(uniforms.membraneRestLength));
        next.searchParams.set("actinCount", String(uniforms.actinCount));
        next.searchParams.set("gActinField", String(uniforms.gActinField));
        next.searchParams.set("areaConservation", String(uniforms.areaConservation));
        for (const key of [
            "polarityMode",
            "polarityTurnRate",
            "rearTurnover",
            "turnoverAge",
            "tetherTurnover",
            "tetherOnRate",
            "tetherOffRate",
            "tetherRecoverySteps",
            "motorRearBias",
            "frontAlignment",
            "tetherLoadOff",
            "colourAge",
        ])
            next.searchParams.set(key, String(uniforms[key]));
        anchor.href = next.toString();
        const active = Number(next.searchParams.get("myosinStrength") ?? 0) === uniforms.myosinStrength &&
            Number(next.searchParams.get("membraneCoupling") ?? 0) === uniforms.membraneCoupling &&
            Number(next.searchParams.get("membraneStiffness") ?? 3) === uniforms.membraneStiffness;
        anchor.setAttribute("aria-current", String(active));
    }
    // GUI for controls for desktop only
    if (!isMobileDevice) {
        let gui = new lil_gui__WEBPACK_IMPORTED_MODULE_19__["default"]({ container: document.getElementById("advanced-controls") });
        const mechanics = gui.addFolder("Actomyosin hypothesis");
        const renewal = gui.addFolder("Polarity and renewal");
        renewal.add(uniforms, "polarityMode", { materialPole: 0, persistentDirection: 1 }).name("Polarity frame");
        renewal.add(uniforms, "polarityTurnRate", 0.001, 0.1, 0.001).name("Turning / step");
        renewal.add(uniforms, "rearTurnover", 0, 0.1, 0.005).name("Aged rear clearance");
        renewal.add(uniforms, "turnoverAge", 100, 2000, 50).name("Actin maturation steps");
        renewal.add(uniforms, "motorRearBias", 0, 1, 0.05).name("Mature-rear motor bias");
        renewal.add(uniforms, "frontAlignment", 0, 1, 0.05).name("Front filament alignment");
        renewal.add(uniforms, "colourAge", { assemblyRecency: 0, beadAge: 1 }).name("Actin colours");
        renewal.add(uniforms, "tetherTurnover", { immediateRebinding: 0, finiteBinding: 1 }).name("Tether kinetics");
        renewal.add(uniforms, "tetherOnRate", 0.001, 0.1, 0.001).name("Tether binding / step");
        renewal.add(uniforms, "tetherOffRate", 0, 0.02, 0.001).name("Tether release / step");
        renewal.add(uniforms, "tetherRecoverySteps", 0, 300, 10).name("Tether unbound dwell");
        mechanics.add(uniforms, "myosinStrength", 0, 0.2, 0.005).name("Motor contractility").listen();
        mechanics.add(uniforms, "myosinSpeed", 0, 0.1, 0.005).name("Link shortening / step");
        mechanics.add(uniforms, "membraneCoupling", 0, 0.2, 0.005).name("Membrane tethers").listen();
        mechanics.add(uniforms, "substrateDrag", 0, 20, 0.5).name("Front clutch drag");
        mechanics.add(uniforms, "cortexPolymerization", 0, 0.1, 0.005).name("Basal cortex assembly");
        gui.add(uniforms, "monomerOpacity", 0, 1, 0.05).name("Monomer visibility");
        gui.add(uniforms, "computeStepsPerFrame").min(1).max(75).step(1).name("Max steps / frame");
        gui.add(uniforms, "targetFPS").min(1).max(120).step(1).name("Target FPS");
        gui.add(uniforms, "stiffness").min(0.0).max(2.0).name("Stiffness");
        gui.add(uniforms, "foodNearbyThreshold").min(0.0000001).max(1.0).name("Food Nearby Threshold");
        gui.add(uniforms, "disconnectionProbability").min(0).max(0.999).name("Disconnection probability");
        gui.add(uniforms, "stericSamplingRange").min(1).max(50).step(1).name("Steric Sampling Range");
        gui.add(uniforms, "actinCohesionRange").min(1).max(100).step(1).name("Actin Cohesion Range");
        gui.add(uniforms, "bindProb").min(0.0).max(0.1).step(0.0001).name("Bind Probability");
        gui.add(uniforms, "actinStericForce").min(0.0).max(1.0).name("Actin Steric Force");
        gui.add(uniforms, "actinBendStiffness").min(0.0).max(4.0).name("Actin Bend Stiffness");
        gui.add(uniforms, "actinCosseratIterations").min(0).max(16).step(1).name("Actin Cosserat Iterations");
        gui.add(uniforms, "stericSelfNeighbors").min(0).max(12).step(1).name("Steric Self Neighbors");
        gui.add(uniforms, "equilibriumLineDistance").min(0.01).max(6.0).name("Equilibrium Line Distance");
        gui.add(uniforms, "polymerRepulsion").min(0.0).max(1.0).name("Polymer Repulsion");
        gui.add(uniforms, "monomerMembraneRepulsion").min(0.0).max(2.0).name("Monomer-Membrane Repulsion");
        gui.add(uniforms, "bindLengthFloor").min(1).max(64).step(1).name("Bind Length Floor");
        gui.add(uniforms, "bindLengthSaturation").min(1).max(64).step(1).name("Bind Length Saturation");
        gui.add(uniforms, "movementMode").options({ Idle: 0, "Move East": 1 }).name("Movement Mode");
        // the other membrane settings are tuned and rarely touched; they can still be set from the URL, e.g. ?membraneFlow=0.3
        gui.add(uniforms, "membraneStiffness").min(0.0).max(100.0).name("Membrane Stiffness");
        gui.add(uniforms, "membraneSmoothing").min(0.0).max(0.5).name("Membrane Smoothing");
        gui.add(uniforms, "polymerizationPatchSize").min(0.0).max(0.2).name("Polymerization Patch Size");
        gui.add(uniforms, "polymerizationFieldDecay").min(0.8).max(0.999).step(0.001).name("Polymerization Field Decay");
        gui.add(uniforms, "lamellipodiumStrength").min(0.0).max(2.0).name("Lamellipodium Strength").listen();
        gui.add(uniforms, "lamellipodiumWidth").min(0.0).max(0.5).name("Lamellipodium Width");
        gui.add(uniforms, "lamellipodiumFieldDecay").min(0.8).max(0.999).step(0.001).name("Lamellipodium Field Decay");
        gui.add(uniforms, "branchProbability").min(0.0).max(0.2).step(0.001).name("Branch Probability");
        gui.add(uniforms, "debranchProbability").min(0.0).max(0.01).step(0.0001).name("Debranch Probability");
        gui.add(uniforms, "sproutCount").min(0).max(_sprouts__WEBPACK_IMPORTED_MODULE_12__.MAX_SPROUT_SITES).step(1).name("Sprout Sites");
        gui.add(uniforms, "sproutWidth").min(1).max(16).step(1).name("Sprout Width (nodes)");
        gui.add(uniforms, "sproutFrontBias").min(0.0).max(1.0).name("Sprout Front Bias");
        gui.add(uniforms, "sproutOnSteps").min(100).max(20000).step(100).name("Sprout On Steps");
        gui.add(uniforms, "sproutOffSteps").min(100).max(20000).step(100).name("Sprout Off Steps");
        gui.add({ executeFunction: () => location.reload() }, "executeFunction").name("Reset seed and fields");
        gui
            .add({
            pause: () => {
                setPaused(!paused);
            },
        }, "pause")
            .name("Pause / resume");
        gui.onChange(() => {
            controlsDirty = true;
            livePerformance.input();
            displayCue();
            for (const key of ["lamellipodiumStrength", "myosinStrength", "membraneCoupling"]) {
                document.getElementById(`live-${key}`).value = String(uniforms[key]);
                document.getElementById(`value-${key}`).textContent = uniforms[key].toFixed(key === "lamellipodiumStrength" ? 2 : 3);
            }
        });
        gui.close();
    }
    let lastFrameTime = 0;
    setPaused(paused);
    document.getElementById("demo-notice").hidden = true;
    let framePending = false;
    const getFrameInterval = () => 1000 / uniforms.targetFPS; // Convert FPS to milliseconds
    function frame(currentTime) {
        if (!paused && !recovery.active && !framePending && !manualAdvancePending && currentTime - lastFrameTime >= getFrameInterval() - 0.5) {
            framePending = true;
            const start = performance.now(), input = livePerformance.inputSnapshot();
            const steps = uniforms.adaptiveFrames ? frameBudget.choose(uniforms.computeStepsPerFrame, uniforms.targetFPS) : uniforms.computeStepsPerFrame;
            let encodedAt = start;
            timestep(steps)
                .then(() => {
                encodedAt = performance.now();
                return device.queue.onSubmittedWorkDone();
            })
                .then(() => {
                const done = performance.now();
                frameBudget.observe(steps, done - start, encodedAt - start);
                livePerformance.frame({ at: done, steps, encodeMs: encodedAt - start, queueTailMs: done - encodedAt, totalMs: done - start }, input);
                const perf = livePerformance.snapshot();
                document.getElementById("fpsCounter").textContent = paused
                    ? `Paused · step ${frameNr}`
                    : `${perf.renderFPS.toFixed(0)} FPS · ${perf.stepsPerSecond.toFixed(0)} steps/s · ${steps} step${steps === 1 ? "" : "s"}/frame`;
            })
                .catch(stopSimulation)
                .finally(() => {
                framePending = false;
            });
            lastFrameTime = currentTime;
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return;
}
index().catch((error) => {
    const status = document.getElementById("mechanical-status");
    if (status)
        status.textContent = `Unable to start WebGPU: ${String(error)}`;
    const notice = document.getElementById("demo-notice");
    if (notice) {
        notice.hidden = false;
        notice.textContent = `Unable to start WebGPU: ${String(error)}`;
    }
    console.error(error);
});


/***/ }),

/***/ "./src/mechanics-test.ts":
/*!*******************************!*\
  !*** ./src/mechanics-test.ts ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   testMechanics: () => (/* binding */ testMechanics)
/* harmony export */ });
// Executed only with ?mechanicsTest=1. Tests the actual WGSL pipelines on two
// explicit two-bead filaments and one membrane attachment, not a CPU surrogate.
async function testMechanics(device, buffers, counts, dispatch, configure) {
    const results = [];
    const assert = (name, ok) => {
        results.push({ name, passed: ok });
        if (!ok)
            throw new Error(`Mechanical fixture failed: ${name}`);
    };
    const read = async (buffer) => {
        const copy = device.createBuffer({ size: buffer.size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        const encoder = device.createCommandEncoder();
        encoder.copyBufferToBuffer(buffer, 0, copy, 0, buffer.size);
        device.queue.submit([encoder.finish()]);
        await copy.mapAsync(GPUMapMode.READ);
        const data = copy.getMappedRange().slice(0);
        copy.unmap();
        copy.destroy();
        return data;
    };
    const fixture = async (strength, coupling, drag = 0, detached = false) => {
        const actin = new ArrayBuffer(buffers.actin.size);
        const a = new Uint32Array(actin), af = new Float32Array(actin);
        for (let i = 0; i < counts.actin; i++) {
            a[i * 10] = a[i * 10 + 6] = a[i * 10 + 7] = i;
            af[i * 10 + 2] = af[i * 10 + 3] = 500;
        }
        for (let i = 0; i < 4; i++) {
            af[i * 10 + 2] = [10, 12, 20, 18][i];
            af[i * 10 + 3] = 10;
            af[i * 10 + 4] = i < 2 ? 1 : -1;
            a[i * 10 + 6] = i < 2 ? 0 : 2;
            a[i * 10 + 7] = i < 2 ? 1 : 3;
        }
        const mem = new ArrayBuffer(buffers.membrane.size);
        const mf = new Float32Array(mem), mu = new Uint32Array(mem);
        for (let i = 0; i < counts.membrane; i++) {
            mu[i * 10] = i;
            mu[i * 10 + 6] = (i + 1) % counts.membrane;
            mu[i * 10 + 7] = (i + counts.membrane - 1) % counts.membrane;
            mf[i * 10 + 2] = 1000;
            mf[i * 10 + 3] = 1000;
        }
        mf[2] = 25;
        mf[3] = 10;
        mf[(counts.membrane / 2) * 10 + 2] = 0;
        mf[(counts.membrane / 2) * 10 + 3] = 10;
        const links = new ArrayBuffer(buffers.links.size);
        const lu = new Uint32Array(links), lf = new Float32Array(links);
        lu.set([1, 3, 0, 1, 1, 0, 3, 2], 0);
        lf[2] = 5;
        lu.set([3, 0, 0, 1, 3, 2, 0, 0], 256 * 8);
        lf[256 * 8 + 2] = 1;
        if (detached) {
            a[6] = a[7] = 0;
            a[26] = a[27] = 2;
        }
        device.queue.writeBuffer(buffers.actin, 0, actin);
        device.queue.writeBuffer(buffers.membrane, 0, mem);
        device.queue.writeBuffer(buffers.links, 0, links);
        configure(strength, coupling, drag);
        dispatch();
        await device.queue.onSubmittedWorkDone();
        return {
            forces: new Int32Array(await read(buffers.forces)).subarray(0, 2 * (counts.actin + counts.membrane)),
            actin: new Float32Array(await read(buffers.actin)),
            membrane: new Float32Array(await read(buffers.membrane)),
        };
    };
    let state = await fixture(0, 0);
    assert("off is mechanically inert", state.forces.every((x) => x === 0) && state.actin[2] === 10 && state.membrane[2] === 25);
    state = await fixture(0.05, 0);
    assert("motor contracts opposed filaments", state.actin[2] > 10 && state.actin[22] < 20);
    assert("motor without tether does not move membrane", state.membrane[2] === 25);
    assert("motor forces are reciprocal", state.forces[0] === -state.forces[4] && state.forces[0] > 0);
    state = await fixture(0, 0.05);
    assert("tether pulls membrane toward filament", state.membrane[2] < 25 && state.actin[22] > 20);
    assert("tether reaction acts on actin", state.forces[4] === -state.forces[counts.actin * 2]);
    state = await fixture(0.05, 0.05);
    let fx = 0, fy = 0;
    for (let i = 0; i < state.forces.length; i += 2) {
        fx += state.forces[i];
        fy += state.forces[i + 1];
    }
    assert("combined internal force sums to zero", fx === 0 && fy === 0);
    const freeDisplacement = state.actin[2] - 10;
    state = await fixture(0.05, 0.05, 4);
    assert("clutch reduces motion without changing generated force", state.actin[2] - 10 < freeDisplacement && state.forces[0] > 0);
    state = await fixture(0.05, 0.05, 0, true);
    assert("depolymerized endpoints release motor and tether", state.forces.every((x) => x === 0));
    return results;
}


/***/ }),

/***/ "./src/occupancy.ts":
/*!**************************!*\
  !*** ./src/occupancy.ts ***!
  \**************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   polygonBondCrossing: () => (/* binding */ polygonBondCrossing),
/* harmony export */   polygonLoops: () => (/* binding */ polygonLoops),
/* harmony export */   polygonOccupancy: () => (/* binding */ polygonOccupancy)
/* harmony export */ });
// Conservative y-band edge index. Predicates remain exact; long edges are
// retained in a global list and long bond queries fall back to all edges.
// No boundary/collision is discarded to improve diagnostic latency.
// With `links: true` adjacency comes from the membrane `tail` links (word 6)
// instead of index order, so fusion/scission can re-link the same buffer into
// several closed loops. Degenerate self-links and links without a destination
// vertex carry no edge and are skipped; every edge that exists is indexed.
const BAND = 4;
const TAIL_WORD = 6; // segment word 6 holds `tail`: the next vertex along the ring
const HEAD_WORD = 7; // segment word 7 holds `head`: the previous vertex along the ring
function edgeIndex(membrane, stride, reverse = false, options) {
    const n = membrane.length / stride;
    const linked = options?.links ? new Uint32Array(membrane.buffer, membrane.byteOffset, membrane.length) : null;
    const edges = [], rows = new Map(), wide = [];
    for (let i = 0; i < n; i++) {
        const j = linked ? linked[i * stride + TAIL_WORD] : (i + (reverse ? n - 1 : 1)) % n;
        if (linked && (j === i || j >= n))
            continue; // free vertex or dead link: no edge to index
        const x = membrane[i * stride + 2], y = membrane[i * stride + 3], bx = membrane[j * stride + 2], by = membrane[j * stride + 3];
        if (![x, y, bx, by].every(Number.isFinite))
            throw new Error("Non-finite membrane geometry");
        const e = { x, y, dx: bx - x, dy: by - y, lx: Math.min(x, bx), hx: Math.max(x, bx), ly: Math.min(y, by), hy: Math.max(y, by) };
        edges.push(e);
        const low = Math.floor(e.ly / BAND), high = Math.floor(e.hy / BAND);
        if (high - low > 256) {
            wide.push(e);
            continue;
        }
        for (let row = low; row <= high; row++) {
            const list = rows.get(row);
            if (list)
                list.push(e);
            else
                rows.set(row, [e]);
        }
    }
    return { edges, rows, wide };
}
// Legacy particle counts use pixel-row sampling; explicit-filament mode uses
// exact y coordinates. The geometry formula/order matches the prior full scan.
function polygonOccupancy(membrane, stride = 10, exact = false, options) {
    const { rows, wide } = edgeIndex(membrane, stride, true, options);
    const cache = new Map();
    return (x, y) => {
        if (!Number.isFinite(x) || !Number.isFinite(y))
            return false;
        const row = Math.floor(y), scanY = exact ? y : row + 0.5;
        const candidates = rows.get(Math.floor(scanY / BAND)) ?? [];
        if (exact) {
            let inside = false;
            for (const list of [candidates, wide])
                for (const e of list) {
                    if (e.y > scanY != e.y + e.dy > scanY && e.x + ((scanY - e.y) * e.dx) / e.dy <= x)
                        inside = !inside;
                }
            return inside;
        }
        let crossings = cache.get(row);
        if (!crossings) {
            crossings = [];
            for (const list of [candidates, wide])
                for (const e of list) {
                    if (e.y > scanY != e.y + e.dy > scanY)
                        crossings.push(e.x + ((scanY - e.y) * e.dx) / e.dy);
                }
            crossings.sort((a, b) => a - b);
            cache.set(row, crossings);
        }
        let lo = 0, hi = crossings.length;
        while (lo < hi) {
            const mid = (lo + hi) >>> 1;
            if (crossings[mid] <= x)
                lo = mid + 1;
            else
                hi = mid;
        }
        return lo % 2 === 1;
    };
}
function polygonBondCrossing(membrane, stride = 10, options) {
    const { edges, rows, wide } = edgeIndex(membrane, stride, false, options);
    return (ax, ay, bx, by) => {
        const dx = bx - ax, dy = by - ay, minX = Math.min(ax, bx), maxX = Math.max(ax, bx), minY = Math.min(ay, by), maxY = Math.max(ay, by);
        const crosses = (list) => {
            for (const e of list) {
                if (maxX < e.lx || minX > e.hx || maxY < e.ly || minY > e.hy)
                    continue;
                const denominator = dx * e.dy - dy * e.dx;
                if (Math.abs(denominator) < 1e-8)
                    continue;
                const t = ((e.x - ax) * e.dy - (e.y - ay) * e.dx) / denominator;
                const u = ((e.x - ax) * dy - (e.y - ay) * dx) / denominator;
                if (t > 1e-5 && t < 1 - 1e-5 && u >= 0 && u <= 1)
                    return true;
            }
            return false;
        };
        const low = Math.floor(minY / BAND), high = Math.floor(maxY / BAND);
        if (high - low > 2)
            return crosses(edges);
        if (crosses(wide))
            return true;
        for (let row = low; row <= high; row++)
            if (crosses(rows.get(row) ?? []))
                return true;
        return false;
    };
}
// Topology of a link-followed membrane, always read from the tail links (word
// 6) since fusion/scission can re-link the buffer into several closed loops.
// Inner loops wind opposite to the outer one, so their signed areas subtract.
// Degenerate self-links and links without a destination vertex carry no edge:
// a self-link is a free vertex in no loop, while a dead link counts as broken
// and never joins a loop. Walks stop at visited vertices, so broken topology
// cannot loop forever or count a chain twice.
function polygonLoops(membrane, stride = 10, count = membrane.length / stride) {
    const words = new Uint32Array(membrane.buffer, membrane.byteOffset, membrane.length);
    const visited = new Uint8Array(count);
    const loopAreas = [];
    let brokenLinks = 0;
    for (let i = 0; i < count; i++) {
        const tail = words[i * stride + TAIL_WORD];
        const head = words[i * stride + HEAD_WORD];
        // out-of-range links read as undefined, so dead links count as broken
        if (words[tail * stride + HEAD_WORD] !== i || words[head * stride + TAIL_WORD] !== i)
            brokenLinks++;
        if (visited[i] || tail === i || tail >= count)
            continue;
        // follow tail links once per loop, until the walk closes back on i
        let current = i;
        let vertices = 0;
        let shoelace = 0;
        let closed = false;
        for (;;) {
            visited[current] = 1;
            const next = words[current * stride + TAIL_WORD];
            if (next === current || next >= count)
                break;
            shoelace += membrane[current * stride + 2] * membrane[next * stride + 3] - membrane[next * stride + 2] * membrane[current * stride + 3];
            vertices++;
            if (next === i) {
                closed = true;
                break;
            }
            if (visited[next])
                break;
            current = next;
        }
        if (closed)
            loopAreas.push({ vertices, area: shoelace / 2 });
    }
    loopAreas.sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
    return { loops: loopAreas.length, brokenLinks, loopAreas };
}


/***/ }),

/***/ "./src/random.ts":
/*!***********************!*\
  !*** ./src/random.ts ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   seededRandom: () => (/* binding */ seededRandom)
/* harmony export */ });
// Separate seeded streams for initial positions/keys and CPU sprout scheduling.
// GPU in-place kernels inherited from the prototype are not bitwise deterministic.
function seededRandom(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), state | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}


/***/ }),

/***/ "./src/realtime.ts":
/*!*************************!*\
  !*** ./src/realtime.ts ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FrameBudget: () => (/* binding */ FrameBudget),
/* harmony export */   LivePerformance: () => (/* binding */ LivePerformance)
/* harmony export */ });
class FrameBudget {
    stepMs = 4;
    overheadMs = 2;
    choose(maxSteps, targetFPS) {
        const budget = Math.max(1, 1000 / Math.max(1, targetFPS) - 2 - this.overheadMs);
        return Math.max(1, Math.min(Math.floor(maxSteps), Math.floor(budget / Math.max(0.1, this.stepMs))));
    }
    observe(steps, totalMs, encodeMs) {
        // Fixed physical steps; adapt batching only, never dt or solver iterations.
        this.stepMs = 0.8 * this.stepMs + 0.2 * Math.max(0.1, (totalMs - this.overheadMs) / steps);
        this.overheadMs = 0.9 * this.overheadMs + 0.1 * Math.min(3, encodeMs / Math.max(1, steps));
    }
}
function distribution(values) {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length
        ? { median: sorted[sorted.length >> 1], p95: sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))], max: sorted.at(-1) }
        : null;
}
class LivePerformance {
    frames = [];
    inputs = [];
    inputVersion = 0;
    processedVersion = 0;
    inputAt = 0;
    coalescedInputs = 0;
    input() {
        this.inputAt = performance.now();
        return ++this.inputVersion;
    }
    inputSnapshot() {
        return { version: this.inputVersion, at: this.inputAt };
    }
    frame(sample, input) {
        this.frames.push(sample);
        if (this.frames.length > 600)
            this.frames.shift();
        if (input.version > this.processedVersion) {
            this.coalescedInputs += Math.max(0, input.version - this.processedVersion - 1);
            this.processedVersion = input.version;
            this.inputs.push(sample.at - input.at);
            if (this.inputs.length > 256)
                this.inputs.shift();
        }
    }
    clearFrames() {
        this.frames.length = 0;
    }
    snapshot() {
        const frames = this.frames, span = frames.length > 1 ? (frames.at(-1).at - frames[0].at) / 1000 : 0;
        const intervals = frames.slice(1).map((f, i) => f.at - frames[i].at);
        return {
            windowFrames: frames.length,
            renderFPS: span ? (frames.length - 1) / span : 0,
            stepsPerSecond: span ? frames.slice(1).reduce((n, f) => n + f.steps, 0) / span : 0,
            frameIntervalMs: distribution(intervals),
            encodeMs: distribution(frames.map((f) => f.encodeMs)),
            queueTailMs: distribution(frames.map((f) => f.queueTailMs)),
            inputToCompletedFrameMs: distribution(this.inputs),
            coalescedInputs: this.coalescedInputs,
        };
    }
}


/***/ }),

/***/ "./src/render.ts":
/*!***********************!*\
  !*** ./src/render.ts ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RenderModule: () => (/* binding */ RenderModule)
/* harmony export */ });
/* harmony import */ var _shaders_filament_detail_wgsl__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./shaders/filament-detail.wgsl */ "./src/shaders/filament-detail.wgsl");
/* harmony import */ var _shaders_nuclear_detail_wgsl__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./shaders/nuclear-detail.wgsl */ "./src/shaders/nuclear-detail.wgsl");
/* harmony import */ var _shaders_cortical_links_wgsl__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./shaders/cortical-links.wgsl */ "./src/shaders/cortical-links.wgsl");



class RenderModule {
    device;
    canvasFormat;
    // Rendering resources
    intermediateTexture;
    computeRenderPipeline;
    renderPipeline;
    bindGroupPostProcess;
    renderBindGroup;
    postLayout;
    postEntries;
    screenLayout;
    screenSampler;
    timing = null;
    filamentPipeline = null;
    filamentGroups = [];
    cortexPipeline = null;
    linkPipeline = null;
    linkGroups = [];
    linkDetail = true;
    nuclearPipeline = null;
    nuclearGroups = [];
    cortexGroups = [];
    filamentOutput = null;
    filamentDetail = true;
    opticalGpuMs = null;
    specimenPipeline;
    specimenBindGroup;
    specimenLayout;
    preparesSpecimen;
    viewBuffer;
    size;
    output;
    // `glide` is the time constant, in seconds, with which the view moves to the framed region.
    view = { mode: 1, zoom: 3, focus: 0.15, contrast: 1.2, chroma: 0.45, grain: 0.6, follow: true, autoFit: true, preyStain: 0, scent: 0, dish: 0, cytoplasm: 0, glide: 0.085, tight: false, optical: 0, channel: 0 };
    viewport = null;
    viewportSize() { return this.viewport ?? { width: window.innerWidth, height: window.innerHeight }; }
    rendered = 0;
    camera;
    cameraTarget;
    extent = { width: 200, height: 200 };
    setCellBounds(left, right, top, bottom) {
        if (![left, right, top, bottom].every(Number.isFinite) || right <= left || bottom <= top)
            return;
        this.cameraTarget = { x: (left + right) / 2, y: (top + bottom) / 2 };
        this.extent = { width: right - left, height: bottom - top };
    }
    fittedZoom() {
        const { width, height } = this.viewportSize();
        // `tight` is for stills without page furniture: the framed region fills the image.
        if (this.view.tight)
            return Math.max(0.2, Math.min(8, (width * 0.90) / this.extent.width, (height * 0.90) / this.extent.height));
        return Math.max(0.2, Math.min(this.view.optical === 1 ? 8 : 3.8, (width * 0.76) / this.extent.width, (Math.max(100, height - 160) * 0.78) / this.extent.height));
    }
    fitImmediately() {
        if (this.view.autoFit)
            this.view.zoom = this.fittedZoom();
        if (this.view.follow)
            Object.assign(this.camera, this.cameraTarget);
    }
    screenScale() {
        const { width, height } = this.viewportSize();
        return { x: (this.view.zoom * this.size.width) / width, y: (this.view.zoom * this.size.height) / height };
    }
    outputScale() {
        const { width, height } = this.viewportSize();
        return { x: (this.view.zoom * this.output.width) / width, y: (this.view.zoom * this.output.height) / height };
    }
    screenToWorld(x, y) {
        if (!this.view.mode)
            return { x, y };
        const scale = this.screenScale();
        return { x: this.camera.x + (x - this.size.width / 2) / scale.x, y: this.camera.y + (y - this.size.height / 2) / scale.y };
    }
    worldToScreen(x, y) {
        if (!this.view.mode)
            return { x, y };
        const scale = this.screenScale();
        return { x: (x - this.camera.x) * scale.x + this.size.width / 2, y: (y - this.camera.y) * scale.y + this.size.height / 2 };
    }
    TEXTURE_WORKGROUP_COUNT;
    OUTPUT_WORKGROUP_COUNT;
    constructor(device, canvasFormat, canvasSize, renderShader, textures, sharedLayoutEntries, sharedBindGroupEntries, geometry, externalSpecimen, outputSize = canvasSize, scent, observation = false) {
        this.device = device;
        this.canvasFormat = canvasFormat;
        this.size = canvasSize;
        this.output = outputSize;
        this.camera = { x: canvasSize.width / 2, y: canvasSize.height / 2 };
        this.cameraTarget = { ...this.camera };
        this.TEXTURE_WORKGROUP_COUNT = [Math.ceil(textures.size.width / 16), Math.ceil(textures.size.height / 16)];
        this.OUTPUT_WORKGROUP_COUNT = [Math.ceil(outputSize.width / 16), Math.ceil(outputSize.height / 16)];
        const BINDING_INTERMEDIATE_TEXTURE = 10;
        this.viewBuffer = device.createBuffer({ size: 80, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        this.preparesSpecimen = !externalSpecimen;
        const specimen = externalSpecimen ??
            device.createTexture({
                size: [textures.size.width, textures.size.height],
                format: "rgba16float",
                usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
            });
        const specimenView = specimen.createView();
        const specimenLayout = device.createBindGroupLayout({
            entries: [
                ...sharedLayoutEntries,
                { binding: 13, visibility: GPUShaderStage.COMPUTE, buffer: { type: "read-only-storage" } },
                { binding: 16, visibility: GPUShaderStage.COMPUTE, storageTexture: { access: "write-only", format: "rgba16float" } },
            ],
        });
        this.specimenLayout = specimenLayout;
        this.specimenBindGroup = device.createBindGroup({
            layout: specimenLayout,
            entries: [...sharedBindGroupEntries, { binding: 13, resource: geometry }, { binding: 16, resource: specimenView }],
        });
        this.specimenPipeline = device.createComputePipeline({
            layout: device.createPipelineLayout({ bindGroupLayouts: [specimenLayout] }),
            compute: { module: renderShader, entryPoint: observation ? "build_observation" : "build_specimen" },
        });
        this.intermediateTexture = this.device.createTexture({
            size: [outputSize.width, outputSize.height],
            format: "rgba8unorm",
            usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT,
        });
        const bindGroupLayoutPostProcess = this.device.createBindGroupLayout({
            label: "bindGroupLayoutPostProcess",
            entries: [
                ...sharedLayoutEntries,
                { binding: 11, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: "float" } },
                { binding: 12, visibility: GPUShaderStage.COMPUTE, sampler: { type: "filtering" } },
                { binding: 17, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
                { binding: 18, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: "unfilterable-float" } },
                {
                    binding: BINDING_INTERMEDIATE_TEXTURE,
                    visibility: GPUShaderStage.COMPUTE | GPUShaderStage.FRAGMENT,
                    storageTexture: {
                        access: "write-only",
                        format: "rgba8unorm",
                    },
                },
            ],
        });
        this.postLayout = bindGroupLayoutPostProcess;
        this.postEntries = [
            ...sharedBindGroupEntries,
            { binding: 11, resource: specimenView },
            { binding: 12, resource: device.createSampler({ magFilter: "linear", minFilter: "linear" }) },
            { binding: 17, resource: { buffer: this.viewBuffer } },
            // Pages without a scent field bind one empty texel.
            { binding: 18, resource: (scent ?? device.createTexture({ size: [1, 1], format: "rg8unorm", usage: GPUTextureUsage.TEXTURE_BINDING })).createView() },
            {
                binding: BINDING_INTERMEDIATE_TEXTURE,
                resource: this.intermediateTexture.createView(),
            },
        ];
        this.bindGroupPostProcess = this.device.createBindGroup({ layout: this.postLayout, entries: this.postEntries });
        const pipelineLayoutPostProcess = this.device.createPipelineLayout({
            label: "pipelineLayoutPostProcess",
            bindGroupLayouts: [bindGroupLayoutPostProcess],
        });
        this.computeRenderPipeline = this.device.createComputePipeline({
            layout: pipelineLayoutPostProcess,
            compute: { module: renderShader, entryPoint: "render" },
        });
        const screenSampler = this.device.createSampler({
            magFilter: "nearest",
            minFilter: "nearest",
        });
        this.screenSampler = screenSampler;
        const renderBindGroupLayout = this.device.createBindGroupLayout({
            label: "Render Bind Group Layout",
            entries: [
                { binding: 0, visibility: GPUShaderStage.FRAGMENT, sampler: { type: "non-filtering" } },
                { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: {} },
            ],
        });
        this.screenLayout = renderBindGroupLayout;
        this.renderBindGroup = this.device.createBindGroup({
            label: "Render Bind Group",
            layout: renderBindGroupLayout,
            entries: [
                { binding: 0, resource: screenSampler },
                { binding: 1, resource: this.intermediateTexture.createView() },
            ],
        });
        this.renderPipeline = this.device.createRenderPipeline({
            label: "Render Pipeline",
            layout: this.device.createPipelineLayout({
                bindGroupLayouts: [this.device.createBindGroupLayout({ entries: [] }), renderBindGroupLayout],
            }),
            vertex: {
                module: renderShader,
                entryPoint: "vert",
            },
            fragment: {
                module: renderShader,
                entryPoint: "frag",
                targets: [{ format: this.canvasFormat }],
            },
            primitive: {
                topology: "triangle-list",
            },
        });
        if (device.features.has("timestamp-query")) {
            this.timing = { query: device.createQuerySet({ type: "timestamp", count: 2 }),
                resolve: device.createBuffer({ size: 256, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }),
                read: device.createBuffer({ size: 16, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), busy: false, frames: 0 };
        }
    }
    setFilamentLayers(layers, membranes = []) {
        const device = this.device;
        const module = device.createShaderModule({ code: _shaders_filament_detail_wgsl__WEBPACK_IMPORTED_MODULE_0__ });
        const pipeline = (cortex) => device.createRenderPipeline({
            layout: "auto", vertex: { module, entryPoint: "vertex", constants: { cortex } }, fragment: { module, entryPoint: "fragment", constants: { cortex },
                targets: [{ format: "rgba8unorm", blend: { color: { srcFactor: "one-minus-dst", dstFactor: "one", operation: "add" },
                            alpha: { srcFactor: "zero", dstFactor: "one", operation: "add" } } }] },
            primitive: { topology: "triangle-list" }
        });
        this.filamentPipeline = pipeline(0);
        this.cortexPipeline = pipeline(1);
        const nuclear = device.createShaderModule({ code: _shaders_nuclear_detail_wgsl__WEBPACK_IMPORTED_MODULE_1__ });
        this.nuclearPipeline = device.createRenderPipeline({ layout: "auto", vertex: { module: nuclear, entryPoint: "vertex" },
            fragment: { module: nuclear, entryPoint: "fragment", targets: [{ format: "rgba8unorm", blend: {
                            color: { srcFactor: "one", dstFactor: "one" }, alpha: { srcFactor: "zero", dstFactor: "one" }
                        } }] }, primitive: { topology: "triangle-list" } });
        this.filamentOutput = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        this.filamentGroups = layers.map(layer => ({ count: layer.count, group: device.createBindGroup({
                layout: this.filamentPipeline.getBindGroupLayout(0), entries: [
                    { binding: 0, resource: { buffer: layer.buffer } }, { binding: 1, resource: { buffer: this.viewBuffer } },
                    { binding: 2, resource: { buffer: this.filamentOutput } }
                ]
            }) }));
        this.cortexGroups = membranes.map(layer => ({ ...layer, group: device.createBindGroup({
                layout: this.cortexPipeline.getBindGroupLayout(0), entries: [
                    { binding: 0, resource: { buffer: layer.buffer } }, { binding: 1, resource: { buffer: this.viewBuffer } },
                    { binding: 2, resource: { buffer: this.filamentOutput } }
                ]
            }) }));
        this.nuclearGroups = membranes.filter(m => m.nucleus > 0).map(m => ({ first: m.count - m.nucleus, count: m.nucleus, visible: m.visible,
            group: device.createBindGroup({ layout: this.nuclearPipeline.getBindGroupLayout(0), entries: [
                    { binding: 0, resource: { buffer: m.buffer } }, { binding: 1, resource: { buffer: this.viewBuffer } },
                    { binding: 2, resource: { buffer: this.filamentOutput } }
                ] }) }));
    }
    setMechanicalLinks(motors, layers) {
        const d = this.device, module = d.createShaderModule({ code: _shaders_cortical_links_wgsl__WEBPACK_IMPORTED_MODULE_2__ });
        this.linkPipeline = d.createRenderPipeline({ layout: "auto", vertex: { module, entryPoint: "vertex", constants: { motors } },
            fragment: { module, entryPoint: "fragment", targets: [{ format: "rgba8unorm", blend: {
                            color: { srcFactor: "one-minus-dst", dstFactor: "one" }, alpha: { srcFactor: "zero", dstFactor: "one" }
                        } }] }, primitive: { topology: "triangle-list" } });
        this.linkGroups = layers.map(l => ({ visible: l.visible, count: motors + l.plasma, group: d.createBindGroup({
                layout: this.linkPipeline.getBindGroupLayout(0), entries: [l.actin, l.membrane, l.links, this.viewBuffer, this.filamentOutput]
                    .map((buffer, binding) => ({ binding, resource: { buffer } }))
            }) }));
    }
    // Optical pixels only. No world grid, particles, reaction or solver budget changes.
    resizeOutput(width, height) {
        width = Math.max(128, Math.round(width));
        height = Math.max(128, Math.round(height));
        if (width === this.output.width && height === this.output.height)
            return;
        const old = this.intermediateTexture;
        this.output = { width, height };
        this.OUTPUT_WORKGROUP_COUNT = [Math.ceil(width / 16), Math.ceil(height / 16)];
        this.intermediateTexture = this.device.createTexture({ size: [width, height], format: "rgba8unorm",
            usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT });
        this.postEntries = this.postEntries.map(e => e.binding === 10 ? { binding: 10, resource: this.intermediateTexture.createView() } : e);
        this.bindGroupPostProcess = this.device.createBindGroup({ layout: this.postLayout, entries: this.postEntries });
        this.renderBindGroup = this.device.createBindGroup({ layout: this.screenLayout, entries: [
                { binding: 0, resource: this.screenSampler }, { binding: 1, resource: this.intermediateTexture.createView() }
            ] });
        old.destroy();
    }
    createSpecimenBindings(entries, geometry, output) {
        return this.device.createBindGroup({
            layout: this.specimenLayout,
            entries: [...entries, { binding: 13, resource: geometry }, { binding: 16, resource: output }],
        });
    }
    encodeSpecimen(encoder, group) {
        const pass = encoder.beginComputePass();
        pass.setPipeline(this.specimenPipeline);
        pass.setBindGroup(0, group);
        pass.dispatchWorkgroups(...this.TEXTURE_WORKGROUP_COUNT);
        pass.end();
    }
    render(canvasContext, querySet, resolveBuffer, resultBuffer) {
        // The same glide at any frame rate.
        const now = performance.now(), ease = 1 - Math.exp(-Math.min(0.25, Math.max(0.001, (now - this.rendered) / 1000)) / this.view.glide);
        this.rendered = now;
        if (this.view.mode && this.view.autoFit)
            this.view.zoom += ease * (this.fittedZoom() - this.view.zoom);
        if (this.view.mode && this.view.follow) {
            this.camera.x += ease * (this.cameraTarget.x - this.camera.x);
            this.camera.y += ease * (this.cameraTarget.y - this.camera.y);
        }
        const viewData = new ArrayBuffer(80), f = new Float32Array(viewData), u = new Uint32Array(viewData);
        f.set([this.camera.x, this.camera.y, this.view.zoom]);
        u[3] = this.view.mode;
        f.set([this.view.focus, this.view.contrast, this.view.chroma, this.view.grain], 4);
        const scale = this.outputScale();
        f.set([scale.x, scale.y, this.view.preyStain, this.view.scent, this.view.dish, this.view.cytoplasm], 8);
        u[14] = this.view.optical;
        u[15] = this.view.channel;
        u[16] = this.filamentDetail && this.filamentGroups.length > 0 ? 1 : 0;
        this.device.queue.writeBuffer(this.viewBuffer, 0, viewData);
        const commandEncoder = this.device.createCommandEncoder();
        if (this.view.mode && this.preparesSpecimen) {
            const specimenPass = commandEncoder.beginComputePass();
            specimenPass.setPipeline(this.specimenPipeline);
            specimenPass.setBindGroup(0, this.specimenBindGroup);
            specimenPass.dispatchWorkgroups(...this.TEXTURE_WORKGROUP_COUNT);
            specimenPass.end();
        }
        // 1. Main compute render pass
        const drawFilaments = !!u[16] && this.view.optical === 1 && (this.view.channel === 0 || this.view.channel === 2);
        const timing = this.timing, measure = !!timing && !timing.busy && ++timing.frames % 60 === 0;
        const passCompute = commandEncoder.beginComputePass(measure ? { timestampWrites: {
                querySet: timing.query, beginningOfPassWriteIndex: 0, ...(drawFilaments ? {} : { endOfPassWriteIndex: 1 })
            } } : {});
        passCompute.setPipeline(this.computeRenderPipeline);
        passCompute.setBindGroup(0, this.bindGroupPostProcess);
        passCompute.dispatchWorkgroups(...this.OUTPUT_WORKGROUP_COUNT);
        passCompute.end();
        if (drawFilaments) {
            this.device.queue.writeBuffer(this.filamentOutput, 0, new Float32Array([this.output.width, this.output.height, 0, 0]));
            const detail = commandEncoder.beginRenderPass({ ...(measure ? { timestampWrites: {
                        querySet: timing.query, endOfPassWriteIndex: 1
                    } } : {}), colorAttachments: [{
                        view: this.intermediateTexture.createView(), loadOp: "load", storeOp: "store"
                    }] });
            if (this.view.channel === 0) {
                detail.setPipeline(this.nuclearPipeline);
                for (const n of this.nuclearGroups)
                    if (n.visible()) {
                        detail.setBindGroup(0, n.group);
                        detail.draw(6, 1, 6 * n.count, n.first);
                    }
            }
            detail.setPipeline(this.filamentPipeline);
            for (const layer of this.filamentGroups) {
                detail.setBindGroup(0, layer.group);
                detail.draw(6, layer.count);
            }
            if (this.view.channel === 0 && this.linkPipeline && this.linkDetail) {
                detail.setPipeline(this.linkPipeline);
                for (const layer of this.linkGroups)
                    if (layer.visible()) {
                        detail.setBindGroup(0, layer.group);
                        detail.draw(6, layer.count);
                    }
            }
            if (this.view.channel === 0) {
                detail.setPipeline(this.cortexPipeline);
                for (const layer of this.cortexGroups)
                    if (layer.visible()) {
                        detail.setBindGroup(0, layer.group);
                        detail.draw(6, layer.count);
                    }
            }
            detail.end();
        }
        // 2. Main render pass
        const renderPass = commandEncoder.beginRenderPass({
            colorAttachments: [
                {
                    view: canvasContext.getCurrentTexture().createView(),
                    loadOp: "clear",
                    clearValue: { r: 0, g: 0, b: 0, a: 1 },
                    storeOp: "store",
                },
            ],
        });
        renderPass.setPipeline(this.renderPipeline);
        renderPass.setBindGroup(1, this.renderBindGroup);
        renderPass.draw(6, 1, 0, 0);
        renderPass.end();
        if (measure) {
            commandEncoder.resolveQuerySet(timing.query, 0, 2, timing.resolve, 0);
            commandEncoder.copyBufferToBuffer(timing.resolve, 0, timing.read, 0, 16);
            timing.busy = true;
        }
        this.device.queue.submit([commandEncoder.finish()]);
        if (measure) {
            timing.read.mapAsync(GPUMapMode.READ).then(() => {
                const values = new BigUint64Array(timing.read.getMappedRange());
                const ms = Number(values[1] - values[0]) / 1e6;
                this.opticalGpuMs = this.opticalGpuMs === null ? ms : 0.75 * this.opticalGpuMs + 0.25 * ms;
            }).catch(() => { }).finally(() => { if (timing.read.mapState === "mapped")
                timing.read.unmap(); timing.busy = false; });
        }
    }
    // The rendered image as pixels, read back from the GPU. Unlike drawing the canvas into
    // another canvas, this does not depend on how the browser presents WebGPU canvases.
    async readPixels() {
        const { width, height } = this.output, bytesPerRow = Math.ceil((width * 4) / 256) * 256, staging = this.device.createBuffer({ size: bytesPerRow * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        try {
            const encoder = this.device.createCommandEncoder();
            encoder.copyTextureToBuffer({ texture: this.intermediateTexture }, { buffer: staging, bytesPerRow }, [width, height]);
            this.device.queue.submit([encoder.finish()]);
            await staging.mapAsync(GPUMapMode.READ);
            const padded = new Uint8Array(staging.getMappedRange()), data = new Uint8ClampedArray(width * height * 4);
            for (let y = 0; y < height; y++)
                data.set(padded.subarray(y * bytesPerRow, y * bytesPerRow + width * 4), y * width * 4);
            return new ImageData(data, width, height);
        }
        finally {
            staging.destroy();
        }
    }
}


/***/ }),

/***/ "./src/renewal-test.ts":
/*!*****************************!*\
  !*** ./src/renewal-test.ts ***!
  \*****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   testRenewal: () => (/* binding */ testRenewal)
/* harmony export */ });
// Actual GPU checks for selective renewal, genuine tether dwell, and a polarity
// direction that survives translation. Fresh fixture pages only.
async function testRenewal(device, buffers, counts, configure, dispatch) {
    const checks = [];
    const assert = (name, passed) => {
        checks.push({ name, passed });
        if (!passed)
            throw Error(`Renewal fixture failed: ${name}`);
    };
    const read = async (buffer, offset = 0, size = buffer.size) => {
        const stage = device.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        const e = device.createCommandEncoder();
        e.copyBufferToBuffer(buffer, offset, stage, 0, size);
        device.queue.submit([e.finish()]);
        await stage.mapAsync(GPUMapMode.READ);
        const data = stage.getMappedRange().slice(0);
        stage.unmap();
        stage.destroy();
        return data;
    };
    function membrane(shift = 0, atContact = false) {
        const data = new ArrayBuffer(buffers.membrane.size), u = new Uint32Array(data), f = new Float32Array(data);
        for (let i = 0; i < counts.membrane; i++) {
            const angle = (2 * Math.PI * i) / counts.membrane;
            u[i * 10] = i;
            u[i * 10 + 6] = (i + 1) % counts.membrane;
            u[i * 10 + 7] = (i + counts.membrane - 1) % counts.membrane;
            f[i * 10 + 2] = 50 + shift + 45 * Math.cos(angle);
            f[i * 10 + 3] = 50 + 45 * Math.sin(angle);
            f[i * 10 + 8] = i;
        }
        if (atContact) {
            f[2] = 12;
            f[3] = 50;
        }
        device.queue.writeBuffer(buffers.membrane, 0, data);
    }
    function filaments(age, positions = [10, 14, 85, 89]) {
        const data = new ArrayBuffer(buffers.actin.size), u = new Uint32Array(data), f = new Float32Array(data);
        for (let i = 0; i < counts.actin; i++)
            u[i * 10] = u[i * 10 + 6] = u[i * 10 + 7] = i;
        positions.forEach((x, i) => {
            u[i * 10 + 6] = i < 2 ? 0 : 2;
            u[i * 10 + 7] = i < 2 ? 1 : 3;
            f[i * 10 + 2] = x;
            f[i * 10 + 3] = 50;
            f[i * 10 + 4] = 1;
            f[i * 10 + 9] = age;
        });
        device.queue.writeBuffer(buffers.actin, 0, data);
        return data;
    }
    membrane();
    filaments(1000);
    configure({ polarityMode: 0, cueEnabled: 0 });
    dispatch("polarity");
    configure({
        polarityMode: 1,
        cueEnabled: 1,
        cueX: 100,
        cueY: 50,
        polarityTurnRate: 0.02,
        rearTurnover: 1,
        turnoverAge: 10,
        disconnectionProbability: 0,
        debranchProbability: 0,
    });
    dispatch("polarity");
    dispatch("turnover");
    let u = new Uint32Array(await read(buffers.actin));
    assert("aged rear filament returns to G-actin", u[6] === 0 && u[7] === 0 && u[16] === 1 && u[17] === 1);
    assert("same-aged front filament is protected", u[27] === 3 && u[36] === 2);
    const branch = filaments(0), bu = new Uint32Array(branch), bf = new Float32Array(branch);
    bu[26] = 0;
    bu[27] = 2;
    bf[22] = 12;
    bf[23] = 52;
    bf[29] = 1000;
    bu[36] = 3;
    bu[37] = 3;
    device.queue.writeBuffer(buffers.actin, 0, branch);
    dispatch("turnover");
    u = new Uint32Array(await read(buffers.actin));
    assert("old one-bead branch returns to the soluble pool", u[26] === 2 && u[27] === 2);
    assert("branch removal does not cut the mother filament", u[7] === 1 && u[16] === 0);
    filaments(0);
    dispatch("turnover");
    u = new Uint32Array(await read(buffers.actin));
    assert("young rear network is not prematurely cleared", u[7] === 1 && u[16] === 0);
    const before = new Float32Array(await read(buffers.snapshot, 32 * (counts.actin + counts.membrane + 1), 32));
    membrane(100);
    dispatch("polarity");
    const after = new Float32Array(await read(buffers.snapshot, 32 * (counts.actin + counts.membrane + 1), 32));
    assert("polarity vector persists under cell translation", Math.abs(before[2] - after[2]) < 1e-6 && Math.abs(before[3] - after[3]) < 1e-6 && after[2] > 0.99);
    membrane();
    dispatch("polarity");
    configure({ motorRearBias: 1, myosinStrength: 0.05, myosinSpeed: 0.02 });
    for (const [positions, name, active] of [
        [[10, 14, 20, 16], "mature rear motor produces contraction", true],
        [[80, 84, 90, 86], "mature front motor stays inactive", false],
    ]) {
        filaments(1000, [...positions]);
        const link = new Uint32Array(8 * (256 + counts.membrane));
        link.set([1, 3, 0, 1, 1, 0, 3, 2]);
        new Float32Array(link.buffer)[2] = 5;
        device.queue.writeBuffer(buffers.links, 0, link);
        dispatch("motor");
        const moved = new Float32Array(await read(buffers.actin));
        assert(name, active ? moved[2] > positions[0] && moved[22] < positions[2] : moved[2] === positions[0] && moved[22] === positions[2]);
    }
    membrane(0, true);
    filaments(1000);
    const link = new Uint32Array(8 * (256 + counts.membrane));
    link.set([1, 0, 0, 600, 1, 0, 0, 0], 256 * 8);
    new Float32Array(link.buffer)[256 * 8 + 2] = 2;
    device.queue.writeBuffer(buffers.links, 0, link);
    configure({ membraneCoupling: 0.05, tetherTurnover: 1, tetherOnRate: 1, tetherOffRate: 0, tetherLoadOff: 0, tetherRecoverySteps: 40 });
    dispatch("tether");
    let links = new Uint32Array(await read(buffers.links));
    assert("expired tether enters an unbound dwell", links[256 * 8] === 0 && links[256 * 8 + 3] === 40);
    dispatch("tether");
    links = new Uint32Array(await read(buffers.links));
    assert("tether does not rebind on the next step", links[256 * 8] === 0 && links[256 * 8 + 3] === 39);
    dispatch("tether", 40);
    links = new Uint32Array(await read(buffers.links));
    assert("tether can rebind after its dwell", links[256 * 8] > 0);
    return checks;
}


/***/ }),

/***/ "./src/shaders/cortical-links.wgsl":
/*!*****************************************!*\
  !*** ./src/shaders/cortical-links.wgsl ***!
  \*****************************************/
/***/ ((module) => {

module.exports = "// Display-only. Colony slots [0,motors) join polymer beads; the following\n// slots belong to membrane vertices. Do not interpret nuclear/sensory slots.\noverride motors:u32;\nstruct Node { id:u32,kind:u32,p:vec2f,dir:vec2f,tail:u32,head:u32,arc:f32,age:f32 }\nstruct Link { a:u32,b:u32,rest:f32,age:u32,headA:u32,tailA:u32,headB:u32,tailB:u32 }\nstruct View { center:vec2f,zoom:f32,mode:u32,focus:f32,contrast:f32,chroma:f32,grain:f32,scale:vec2f }\n@group(0) @binding(0) var<storage,read> actin:array<Node>;\n@group(0) @binding(1) var<storage,read> membrane:array<Node>;\n@group(0) @binding(2) var<storage,read> links:array<Link>;\n@group(0) @binding(3) var<uniform> view:View;\n@group(0) @binding(4) var<uniform> size:vec4f;\nstruct V { @builtin(position) pos:vec4f,@location(0) uv:vec2f,\n  @location(1) @interpolate(flat) spec:vec3f }\nfn matches(n:Node,h:u32,t:u32)->bool{return n.head==h && n.tail==t && (n.head!=n.id || n.tail!=n.id);}\n@vertex fn vertex(@builtin(vertex_index)v:u32,@builtin(instance_index)i:u32)->V{\n  let off=V(vec4f(2,2,0,1),vec2f(0),vec3f(0));\n  let l=links[i];if(l.a==0u || l.a>arrayLength(&actin)){return off;}\n  let a=actin[l.a-1u];if(!matches(a,l.headA,l.tailA)){return off;}\n  var dest=vec2f(0);let motor=i<motors;\n  if(motor){\n    if(l.b==0u || l.b>arrayLength(&actin) || l.b==l.a){return off;}\n    let b=actin[l.b-1u];if(!matches(b,l.headB,l.tailB)){return off;}dest=b.p;\n  }else{\n    let m=membrane[i-motors];if(m.kind!=7u || l.b!=0u){return off;}dest=m.p;\n  }\n  let start=(a.p-view.center)*view.scale+size.xy*0.5;\n  let delta=(dest-a.p)*view.scale;let len=length(delta);if(len<0.02){return off;}\n  let axis=delta/len;let normal=vec2f(-axis.y,axis.x);\n  let q=array<vec2f,6>(vec2f(0,-1),vec2f(1,-1),vec2f(0,1),vec2f(0,1),vec2f(1,-1),vec2f(1,1))[v];\n  let uv=vec2f(mix(-2.0,len+2.0,q.x),2.0*q.y);\n  let p=start+uv.x*axis+uv.y*normal;\n  let ext=clamp((length(dest-a.p)-l.rest)/max(l.rest,0.1),0.0,1.0);\n  return V(vec4f(p/size.xy*vec2f(2,-2)+vec2f(-1,1),0,1),uv,vec3f(len,ext,select(0.0,1.0,motor)));\n}\n@fragment fn fragment(v:V)->@location(0) vec4f{\n  let len=v.spec.x;let motor=v.spec.z>0.5;\n  let d=length(vec2f(max(max(-v.uv.x,v.uv.x-len),0.0),v.uv.y));\n  let cap=min(length(v.uv),length(v.uv-vec2f(len,0)));\n  let line=1.0-smoothstep(0.10,select(0.80,1.15,motor),d);\n  let ends=1.0-smoothstep(0.35,select(0.90,1.55,motor),cap);\n  let emiss=select(vec3f(0.32,0.135,0.018),vec3f(0.88,0.085,0.235),motor);\n  return vec4f(emiss*(max(line,ends)*(0.55+0.45*v.spec.y)),0);\n}\n";

/***/ }),

/***/ "./src/shaders/filament-detail.wgsl":
/*!******************************************!*\
  !*** ./src/shaders/filament-detail.wgsl ***!
  \******************************************/
/***/ ((module) => {

module.exports = "// Display-only geometry from actual linked actin; no synthetic strands.\nstruct Segment { id:u32,subtype:u32,position:vec2f,orientation:vec2f,tail:u32,head:u32,arc:f32,age:f32 }\n// Membrane vertices share the same ten-word position/link layout.\noverride cortex:bool=false;\nstruct View {\n  center:vec2f,zoom:f32,mode:u32,focus:f32,contrast:f32,chroma:f32,grain:f32,\n  screenScale:vec2f,preyStain:f32,scent:f32,dish:f32,cytoplasm:f32,optical:u32,channel:u32,filaments:u32\n}\n@group(0) @binding(0) var<storage,read> segments:array<Segment>;\n@group(0) @binding(1) var<uniform> view:View;\n@group(0) @binding(2) var<uniform> outputSize:vec4f;\nstruct Vertex {\n  @builtin(position) position:vec4f,\n  @location(0) local:vec2f,\n  @location(1) @interpolate(flat) length:f32,\n  @location(2) @interpolate(flat) radius:f32,\n  @location(3) @interpolate(flat) strength:f32\n}\n@vertex fn vertex(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Vertex{\n  var out:Vertex;out.position=vec4f(2,2,0,1);out.local=vec2f(0);out.length=0;out.radius=0;out.strength=0;\n  let bead=segments[i];\n  if(cortex && bead.subtype!=7u && bead.subtype!=9u){return out;}\n  if(bead.tail==i||bead.tail>=arrayLength(&segments)){return out;}\n  let a=(segments[bead.tail].position-view.center)*view.screenScale+outputSize.xy*0.5;\n  let b=(bead.position-view.center)*view.screenScale+outputSize.xy*0.5;\n  let d=b-a;let len=length(d);\n  if(len<0.0001){return out;}\n  let axis=d/len;let normal=vec2f(-axis.y,axis.x);\n  // Display contrast follows actual link age and local turning, not synthetic\n  // strands or seeded noise. Adjacent real links supply the signal at overlaps.\n  var turn=0.0;\n  if(bead.head<arrayLength(&segments) && bead.head!=i){\n    let ahead=(segments[bead.head].position-bead.position)*view.screenScale;\n    turn=clamp(1.0-dot(axis,ahead/max(length(ahead),0.0001)),0,1);\n  }\n  out.strength=select(0.68+0.26*(1.0-exp(-bead.age/110.0))+0.16*turn,0.70+0.30*sqrt(turn),cortex);\n  let radius=select(clamp(0.12*view.screenScale.x,0.35,0.8),clamp(0.34*view.screenScale.x,0.8,1.5),cortex);\n  let pad=radius+0.75;\n  let corners=array<vec2f,6>(vec2f(0,-1),vec2f(1,-1),vec2f(0,1),vec2f(0,1),vec2f(1,-1),vec2f(1,1));\n  let q=corners[v];let local=vec2f(mix(-pad,len+pad,q.x),q.y*pad);\n  let pixel=a+axis*local.x+normal*local.y;\n  out.position=vec4f(pixel/outputSize.xy*vec2f(2,-2)+vec2f(-1,1),0,1);\n  out.local=local;out.length=len;out.radius=radius;return out;\n}\n@fragment fn fragment(in:Vertex)->@location(0) vec4f{\n  let outside=max(max(-in.local.x,in.local.x-in.length),0.0);\n  let distance=length(vec2f(outside,in.local.y));\n  let coverage=1.0-smoothstep(max(0.0,in.radius-0.35),in.radius+0.65,distance);\n  let brightness=1.0-exp(-0.55*view.contrast);\n  let color=select(vec3f(0.025,0.96,0.13),vec3f(0.82),view.channel==2u);\n  if(cortex){return vec4f(vec3f(0.94,0.016,0.033)*coverage*in.strength,0);}\n  return vec4f(color*coverage*brightness*in.strength,0);\n}\n";

/***/ }),

/***/ "./src/shaders/includes/actomyosin.wgsl":
/*!**********************************************!*\
  !*** ./src/shaders/includes/actomyosin.wgsl ***!
  \**********************************************/
/***/ ((module) => {

module.exports = "// Coarse-grained, transient contractile crosslinks between EXPLICIT actin beads.\n// Shortening a link represents motor work; it is not an ATP cycle or a prediction\n// of molecular stepping. Each force has an equal and opposite partner. Snapshots\n// and fixed-point scatter accumulation prevent read/write races in these passes.\nconst MOTOR_SLOTS = 256u;\nconst FORCE_SCALE = 65536.0;\n// Colony replaces these hooks with GPU sensory/cortex state; the single-cell model stays unchanged.\nfn sensory_enabled() -> bool { return false; }\nfn sensory_goal(axis:vec2f, goal:vec2f) -> vec2f { return goal; }\nfn sensory_gain() -> f32 { return 1.0; }\nfn cortex_enabled() -> bool { return false; }\nfn cortex_activity(p:vec2f) -> f32 { return 1.0; }\nfn cortex_recruitment(v:u32) -> f32 { return 1.0; }\nfn exploratory_signal(p:vec2f) -> f32 { return -1.0; }\nfn exploratory_inhibition(p:vec2f) -> f32 { return -1.0; }\nfn deformable_nucleus() -> bool { return false; }\nfn exploratory_model() -> bool { return false; }\nfn contact_growth_axis(p:vec2f)->vec2f{return vec2f(0);}\nfn phagocytic_activity(p:vec2f)->f32{return 0.0;}\nfn frozen_blur_layer(layer:u32,p:vec2i)->f32{return 0.0;}\nfn freeze_field_pixel(p:vec2i){}\nfn bound_membrane_site(i:u32)->bool{return false;}\nfn membrane_anchor_accessible(vertex:u32,bead:u32)->bool{return true;}\nfn mechanical_birth_clear(a:vec2f,b:vec2f)->bool{return true;}\nfn growth_axis(p:vec2f) -> vec2f {\n  if(exploratory_signal(p)>=0.0){\n    let local=contact_growth_axis(p);\n    if(dot(local,local)>0.5){return local;}\n    return normalize_safely(p-cell_center());\n  }\n  return polarity_axis();\n}\nstruct MechanicalSnapshot {\n  position: vec2<f32>,\n  orientation: vec2<f32>,\n  head: u32,\n  tail: u32,\n  attached: u32,\n  unused: u32,\n}\nstruct MechanicalLink {\n  a: u32, // actin index + 1, zero means unbound\n  b: u32,\n  rest: f32,\n  age: u32,\n  headA: u32,\n  tailA: u32,\n  headB: u32,\n  tailB: u32,\n}\nstruct MechanicalForce { x: atomic<i32>, y: atomic<i32> }\n@group(GROUP_INDEX) @binding(MECHANICAL_SNAPSHOT)\nvar<storage, read_write> mechanical_snapshot: array<MechanicalSnapshot>;\n@group(GROUP_INDEX) @binding(MECHANICAL_LINKS)\nvar<storage, read_write> mechanical_links: array<MechanicalLink>;\n@group(GROUP_INDEX) @binding(MECHANICAL_FORCES)\nvar<storage, read_write> mechanical_forces: array<MechanicalForce>;\n\nfn add_mechanical_force(i: u32, f: vec2<f32>) {\n  atomicAdd(&mechanical_forces[i].x, i32(round(f.x * FORCE_SCALE)));\n  atomicAdd(&mechanical_forces[i].y, i32(round(f.y * FORCE_SCALE)));\n}\n\n// Legacy mode uses a selected material vertex; renewal mode uses a persistent\n// cell-centred direction. Both prescribe polarity, not spontaneous biochemical\n// polarization or a translational steering force.\nfn cue_slot() -> u32 { return controls.actinCount + controls.membraneCount + 1u; }\nfn front_index() -> u32 { return mechanical_snapshot[cue_slot()].head; }\nfn front_arc() -> f32 { return f32(front_index()) / f32(controls.membraneCount); }\nfn polarity_axis() -> vec2<f32> {\n  let p = mechanical_snapshot[cue_slot()].orientation;\n  return select(vec2<f32>(1.0, 0.0), p, dot(p,p) > 0.5);\n}\nfn cell_center() -> vec2<f32> { return mechanical_snapshot[enclosure_slot()].position; }\nfn front_coordinate(p: vec2<f32>, material_arc: f32) -> f32 {\n  if (controls.polarityMode == 0u) { return fract(material_arc - front_arc()); }\n  let radial = normalize_safely(p - cell_center());\n  let axis = polarity_axis();\n  return fract(atan2(cross2(axis, radial), dot(axis, radial)) / (2.0 * PI) + 1.0);\n}\n\n@compute @workgroup_size(1)\nfn resolve_front_cue() {\n  var nearest = 0u;\n  if (controls.polarityMode != 0u) {\n    var state = mechanical_snapshot[cue_slot()];\n    let initialized = dot(state.orientation,state.orientation) > 0.5;\n    var axis = select(vec2<f32>(1.0,0.0),state.orientation,initialized);\n    // Sensory mode uses the seeded heading only as an initial condition, never as a later goal.\n    if(sensory_enabled() && !initialized && distance(controls.cueTarget,cell_center())>1e-4){\n      axis=normalize_safely(controls.cueTarget-cell_center());\n    }\n    var goalDirection = vec2<f32>(bitcast<f32>(state.attached),bitcast<f32>(state.unused));\n    if (!initialized || state.tail != controls.cueVersion) {\n      goalDirection = vec2<f32>(1.0,0.0);\n      if (controls.cueEnabled != 0u) {\n        goalDirection=axis;\n        if(distance(controls.cueTarget,cell_center()) > 1e-4) {goalDirection = normalize_safely(controls.cueTarget-cell_center());}\n      }\n    }\n    goalDirection = sensory_goal(axis,goalDirection);\n    let angle = atan2(cross2(axis,goalDirection),dot(axis,goalDirection));\n    axis = rotate(axis,clamp(angle,-controls.polarityTurnRate,controls.polarityTurnRate));\n    var furthest = -1e30;\n    // the plasma and phagosome membrane only; the nucleus vertices are the last ones\n    for (var i=0u;i<nucleus_start();i++) {\n      let projection=dot(membrane[i].position-cell_center(),axis);\n      if(projection>furthest){furthest=projection;nearest=i;}\n    }\n    state.orientation=axis;state.attached=bitcast<u32>(goalDirection.x);state.unused=bitcast<u32>(goalDirection.y);\n    state.head=nearest;state.tail=controls.cueVersion;state.position=membrane[nearest].position;\n    mechanical_snapshot[cue_slot()]=state;\n    return;\n  }\n  if (controls.cueEnabled != 0u) {\n    var distance_squared = 1e30;\n    for (var i = 0u; i < nucleus_start(); i++) {\n      let delta = membrane[i].position - controls.cueTarget;\n      let d = dot(delta, delta);\n      if (d < distance_squared) { distance_squared = d; nearest = i; }\n    }\n  }\n  // Selection only: no position, force, or velocity is written to the cell.\n  mechanical_snapshot[cue_slot()].head = nearest;\n  mechanical_snapshot[cue_slot()].tail = controls.cueVersion;\n  mechanical_snapshot[cue_slot()].position = membrane[nearest].position;\n  mechanical_snapshot[cue_slot()].orientation = vec2<f32>(0.0);\n}\n\n@compute @workgroup_size(1)\nfn draw_resolved_cue() {\n  if (controls.cueEnabled == 0u && controls.polarityMode == 0u) { return; }\n  let p = membrane[front_index()].position;\n  mechanical_snapshot[cue_slot()].position = p;\n  for (var y = -3; y <= 3; y++) {\n    for (var x = -3; x <= 3; x++) {\n      if (x*x+y*y<=9) { store_texture(parameter_fields, DEBUG, as_vec2i(p)+vec2<i32>(x,y), 8.0); }\n    }\n  }\n  if (controls.polarityMode != 0u) {\n    for (var t=0.0;t<=10.0;t+=1.0) {store_texture(parameter_fields,DEBUG,as_vec2i(p+polarity_axis()*t),8.0);}\n  }\n}\n\nfn front_fraction(p: vec2<f32>) -> f32 {\n  let local=exploratory_signal(p);if(local>=0.0){return max(clamp(2.0*local,0.0,1.0),phagocytic_activity(p));}\n  if (controls.polarityMode != 0u) {\n    let radius=sqrt(max(1.0,mechanical_snapshot[enclosure_slot()].orientation.x)/PI);\n    return clamp(0.5+0.5*dot(p-cell_center(),polarity_axis())/radius,0.0,1.0);\n  }\n  let n = controls.actinCount;\n  let i = front_index();\n  let rear = mechanical_snapshot[n + (i + controls.membraneCount / 2u) % controls.membraneCount].position;\n  let front = mechanical_snapshot[n + i].position;\n  let axis = front - rear;\n  return clamp(dot(p - rear, axis) / max(dot(axis, axis), 1.0), 0.0, 1.0);\n}\nfn rear_maturity(p: vec2<f32>, age: f32) -> f32 {\n  let local=exploratory_signal(p);\n  if(local>=0.0){return (1.0-phagocytic_activity(p))*clamp(0.35+3.0*exploratory_inhibition(p)-local,0.0,1.0)*smoothstep(40.0,100.0,age);}\n  let rear=1.0-smoothstep(0.3,0.7,front_fraction(p));\n  let scale=max(1.0,controls.turnoverAge);\n  return rear*smoothstep(scale,2.0*scale,age);\n}\nfn growing_head(s: Segment) -> bool {\n  return is_head(s) && s.subtype != FILOPODIAL_ACTIN && (controls.rearTurnover <= 0.0 || rear_maturity(s.position,s.age) < 0.5);\n}\n\nfn same_actin(i: u32, h: u32, t: u32) -> bool {\n  let s = mechanical_snapshot[i];\n  return s.attached == 1u && s.head == h && s.tail == t;\n}\n\n@compute @workgroup_size(WGSZ)\nfn snapshot_mechanics(@builtin(global_invocation_id) id: vec3u) {\n  let i = id.x;\n  let n = controls.actinCount;\n  if (i >= n + controls.membraneCount) { return; }\n  var s: Segment;\n  if (i < n) { s = actines[i]; } else { s = membrane[i - n]; }\n  mechanical_snapshot[i] = MechanicalSnapshot(s.position, s.orientation, s.head, s.tail,\n    select(0u, 1u, s.head != s.id || s.tail != s.id), bitcast<u32>(s.age));\n  atomicStore(&mechanical_forces[i].x, 0);\n  atomicStore(&mechanical_forces[i].y, 0);\n}\n\n@compute @workgroup_size(WGSZ)\nfn freeze_membrane_geometry(@builtin(global_invocation_id) id:vec3u){\n  let i=id.x;if(i>=controls.membraneCount){return;}\n  let s=membrane[i];\n  mechanical_snapshot[controls.actinCount+i]=MechanicalSnapshot(s.position,s.orientation,s.head,s.tail,1u,0u);\n}\nfn membrane_solver_position(i:u32)->vec2f{\n  if(exploratory_model()){return mechanical_snapshot[controls.actinCount+i].position;}\n  return membrane[i].position;\n}\n@compute @workgroup_size(WGSZ)\nfn freeze_actin_geometry(@builtin(global_invocation_id) id:vec3u){\n  let i=id.x;if(i>=controls.actinCount){return;}\n  let s=actines[i];\n  mechanical_snapshot[i]=MechanicalSnapshot(s.position,s.orientation,s.head,s.tail,\n    select(0u,1u,s.head!=i||s.tail!=i),bitcast<u32>(s.age));\n}\nfn actin_solver_segment(i:u32)->Segment{\n  var s=actines[i];\n  if(exploratory_model()){\n    s.position=mechanical_snapshot[i].position;s.orientation=mechanical_snapshot[i].orientation;\n  }\n  return s;\n}\n@compute @workgroup_size(WGSZ)\nfn motor_links(@builtin(global_invocation_id) id: vec3u) {\n  let slot = id.x;\n  if (slot >= MOTOR_SLOTS) { return; }\n  let rng = controls.actinCount + controls.membraneCount + slot;\n  if (controls.myosinStrength <= 0.0) { mechanical_links[slot].a = 0u; return; }\n  var link = mechanical_links[slot];\n  if (link.a > 0u) {\n    let a = link.a - 1u;\n    let b = link.b - 1u;\n    if (!same_actin(a, link.headA, link.tailA) || !same_actin(b, link.headB, link.tailB) ||\n        link.age >= 300u || distance(mechanical_snapshot[a].position, mechanical_snapshot[b].position) > 24.0) {\n      link.a = 0u;\n    }\n  }\n  if (link.a == 0u) {\n    // Bounded search. No teleportation or global pull: a motor must find two\n    // nearby polymerized beads, on different local filament segments.\n    for (var trial = 0u; trial < 24u; trial++) {\n      var a = min(u32(random_uniform(rng) * f32(controls.actinCount)), controls.actinCount - 1u);\n      var recruitment=1.0;\n      if(cortex_enabled()){\n        // The SAME finite motor slots sample the cortical network, replacing rear-biased selection.\n        let v=min(u32(random_uniform(rng)*f32(nucleus_start())),nucleus_start()-1u);\n        recruitment=cortex_recruitment(v);\n        let p=membrane[v].position;\n        let q=as_vec2i(p+normalize_safely(cell_center()-p)*(2.0+6.0*random_uniform(rng)));\n        let candidate=load_texture_index(POLYMER_INDEX,q);\n        if(candidate==0u || candidate>controls.actinCount){continue;}\n        a=candidate-1u;\n      }\n      let sa = mechanical_snapshot[a];\n      if (sa.attached == 0u) { continue; }\n      if(cortex_enabled()){\n        if(random_uniform(rng)>recruitment){continue;}\n      }else{\n        if(random_uniform(rng) < front_fraction(sa.position)){continue;}\n        if (controls.motorRearBias > 0.0 && random_uniform(rng) > mix(1.0,rear_maturity(sa.position,bitcast<f32>(sa.unused)),controls.motorRearBias)) { continue; }\n      }\n      let theta = random_uniform(rng) * 2.0 * PI;\n      let radius = 3.0 + random_uniform(rng) * 9.0;\n      let q = as_vec2i(sa.position + radius * vec2<f32>(cos(theta), sin(theta)));\n      let signal = load_texture_index(POLYMER_INDEX, q);\n      if (signal == 0u || signal > controls.actinCount) { continue; }\n      let b = signal - 1u;\n      let sb = mechanical_snapshot[b];\n      let d = distance(sa.position, sb.position);\n      if (a == b || b == sa.head || b == sa.tail || a == sb.head || a == sb.tail ||\n          sb.attached == 0u || any(as_vec2i(sb.position) != q) || d < 3.0 || d > 12.0 ||\n          dot(sa.orientation, sb.orientation) > 0.5) { continue; }\n      link = MechanicalLink(a + 1u, b + 1u, d, 0u, sa.head, sa.tail, sb.head, sb.tail);\n      break;\n    }\n  }\n  if (link.a > 0u) {\n    let a = link.a - 1u;\n    let b = link.b - 1u;\n    let offset = mechanical_snapshot[b].position - mechanical_snapshot[a].position;\n    let d = length(offset);\n    var activation=mix(1.0,0.5*(rear_maturity(mechanical_snapshot[a].position,bitcast<f32>(mechanical_snapshot[a].unused))+\n      rear_maturity(mechanical_snapshot[b].position,bitcast<f32>(mechanical_snapshot[b].unused))),controls.motorRearBias);\n    if(cortex_enabled()){activation=cortex_activity(0.5*(mechanical_snapshot[a].position+mechanical_snapshot[b].position));}\n    link.rest = max(2.0, link.rest - controls.myosinSpeed * activation);\n    let f = normalize_safely(offset) * min(0.1, controls.myosinStrength * activation * max(0.0, d - link.rest));\n    add_mechanical_force(a, f);\n    add_mechanical_force(b, -f);\n    link.age++;\n  }\n  mechanical_links[slot] = link;\n}\n\n// Links between the nucleus and the actin network (colony). In cells the nuclear envelope is tied\n// to the cytoskeleton by LINC complexes, and myosin pulls on the actin that they hold. Here each\n// vertex of the nuclear surface can bind one filament bead that lies outward of it within\n// `linkReach`. The link is slack when it forms and shortens by `linkSpeed` per step, as a motor link\n// does. It pulls the two ends together with equal and opposite force, at most `linkForce`, and lets\n// go when its bead leaves the filament, when it has shortened fully, when it is stretched far beyond\n// its reach, when its bead has come round behind the surface, or after NUCLEAR_LINK_LIFE steps.\n// The force moves the bead by the bead's mobility and the nucleus by `linkMobility`, summed over\n// its links. (Contact with membranes stays what it was: a position correction averaged over the\n// vertices of the disc, not a force on this scale.)\n// Nothing here says which way the nucleus should go. A bead at the front of the cell is held by the\n// substrate clutch and a bead at the rear is not, so the front links grow taut and the rear ones reel\n// their beads in; and a link carries the nucleus with its bead for as long as it has not shortened.\n// What is assumed: that such links exist at this density, and the four numbers.\nconst NUCLEAR_LINK_SHORTEST = 2.0;\nconst NUCLEAR_LINK_STIFFNESS = 0.5;\nconst NUCLEAR_LINK_PAUSE = 12u;\nconst NUCLEAR_LINK_LIFE = 240u;\nfn nuclear_link(i: u32) {\n  let slot = MOTOR_SLOTS + i;\n  let m = controls.actinCount + i;\n  let p = mechanical_snapshot[m].position;\n  let outward = normalize_safely(p - mechanical_snapshot[nucleus_slot()].position);\n  let rng = controls.actinCount + i;\n  var link = mechanical_links[slot];\n  if (link.a > 0u) {\n    let offset = mechanical_snapshot[link.a - 1u].position - p;\n    if (!same_actin(link.a - 1u, link.headA, link.tailA) || link.age >= NUCLEAR_LINK_LIFE || link.rest <= NUCLEAR_LINK_SHORTEST ||\n        length(offset) > 1.5 * controls.linkReach || dot(offset, outward) < 0.0) {\n      link.a = 0u;\n      link.age = NUCLEAR_LINK_PAUSE;\n    }\n  }\n  if (link.a == 0u) {\n    if (link.age > 0u) { link.age--; mechanical_links[slot] = link; return; }\n    // A bounded search in a cone about the outward normal: no teleportation and no global pull.\n    for (var trial = 0u; trial < 6u; trial++) {\n      let away = 3.0 + random_uniform(rng) * max(0.0, controls.linkReach - 3.0);\n      let q = as_vec2i(p + away * rotate(outward, (random_uniform(rng) - 0.5) * 1.4));\n      let signal = load_texture_index(POLYMER_INDEX, q);\n      if (signal == 0u || signal > controls.actinCount) { continue; }\n      let s = mechanical_snapshot[signal - 1u];\n      if (s.attached != 1u || any(as_vec2i(s.position) != q)) { continue; }\n      link = MechanicalLink(signal, 0u, distance(p, s.position), 0u, s.head, s.tail, 0u, 0u);\n      break;\n    }\n  }\n  if (link.a > 0u) {\n    let a = link.a - 1u;\n    let offset = mechanical_snapshot[a].position - p;\n    link.rest = max(NUCLEAR_LINK_SHORTEST, link.rest - controls.linkSpeed);\n    let f = normalize_safely(offset) * min(controls.linkForce, NUCLEAR_LINK_STIFFNESS * max(0.0, length(offset) - link.rest));\n    // The disc is restored around the mean of its vertices, so a displacement d of one vertex moves\n    // the nucleus by d / nucleusCount.\n    // The rigid-disc rule compensates for averaging all vertices. An elastic loop must\n    // not amplify a local force by that count: it would create sharp, unphysical dents.\n    let response=select(controls.linkMobility*f32(controls.nucleusCount),1.0,deformable_nucleus());\n    add_mechanical_force(m, f * response);\n    add_mechanical_force(a, -f);\n    link.age++;\n  }\n  mechanical_links[slot] = link;\n}\n\n@compute @workgroup_size(WGSZ)\nfn membrane_tethers(@builtin(global_invocation_id) id: vec3u) {\n  let i = id.x;\n  if (i >= controls.membraneCount) { return; }\n  let slot = MOTOR_SLOTS + i;\n  if (is_nucleus(i) && controls.linkSpeed > 0.0) { nuclear_link(i); return; }\n  if (controls.membraneCoupling <= 0.0) { mechanical_links[slot].a = 0u; mechanical_links[slot].age = 0u; return; }\n  // The cortex does not bind a phagosome. A phagosome is drawn in only gently (simulate.wgsl), so\n  // tethers to a flowing network drew it out into a long sleeve and pressed what it held flat.\n  if (membrane[i].subtype == PHAGOSOME) { mechanical_links[slot].a = 0u; mechanical_links[slot].age = 0u; return; }\n  let m = controls.actinCount + i;\n  let p = mechanical_snapshot[m].position;\n  var link = mechanical_links[slot];\n  let rng = controls.actinCount + i;\n  if (link.a > 0u) {\n    let extension=distance(mechanical_snapshot[link.a - 1u].position,p);\n    var detach = !same_actin(link.a - 1u, link.headA, link.tailA) || link.age >= 600u || extension > 24.0;\n    if(!detach && !membrane_anchor_accessible(i,link.a-1u)){detach=true;}\n    if (controls.tetherTurnover != 0u) {\n      let hazard=controls.tetherOffRate+controls.tetherLoadOff*max(0.0,extension-link.rest);\n      detach = detach || random_uniform(rng) < 1.0-exp(-hazard);\n    }\n    if (detach) {\n      link.a=0u;\n      if (controls.tetherTurnover != 0u) {\n        link.age=controls.tetherRecoverySteps;\n        mechanical_links[slot]=link;\n        atomicAdd(&telemetry[TELEMETRY_TETHER_RELEASED],1u);\n        return;\n      }\n    }\n  }\n  if (link.a == 0u) {\n    if (controls.tetherTurnover != 0u) {\n      if (link.age>0u) {link.age--;mechanical_links[slot]=link;return;}\n      if (random_uniform(rng) >= controls.tetherOnRate) { return; }\n    }\n    var best = 13.0;\n    // Deterministic local search over the current polymer index. A tether binds\n    // slack at the observed distance and becomes tensile only after separation.\n    for (var dy = -12; dy <= 12; dy += 2) {\n      for (var dx = -12; dx <= 12; dx += 2) {\n        let q = as_vec2i(p) + vec2<i32>(dx, dy);\n        let signal = load_texture_index(POLYMER_INDEX, q);\n        if (signal == 0u || signal > controls.actinCount) { continue; }\n        let a = signal - 1u;\n        let s = mechanical_snapshot[a];\n        let d = distance(p, s.position);\n        if (s.attached == 1u && all(as_vec2i(s.position) == q) && d < best && membrane_anchor_accessible(i,a)) {\n          best = d;\n          link = MechanicalLink(a + 1u, 0u, d, 0u, s.head, s.tail, 0u, 0u);\n        }\n      }\n    }\n  }\n  if (link.a > 0u) {\n    let a = link.a - 1u;\n    let offset = mechanical_snapshot[a].position - p;\n    let f = normalize_safely(offset) * min(0.1, controls.membraneCoupling * max(0.0, length(offset) - link.rest));\n    add_mechanical_force(m, f);\n    add_mechanical_force(a, -f);\n    link.age++;\n  }\n  mechanical_links[slot] = link;\n}\n\n@compute @workgroup_size(WGSZ)\nfn apply_mechanical_forces(@builtin(global_invocation_id) id: vec3u) {\n  let i = id.x;\n  if (i >= controls.actinCount + controls.membraneCount) { return; }\n  let force = vec2<f32>(f32(atomicLoad(&mechanical_forces[i].x)), f32(atomicLoad(&mechanical_forces[i].y))) / FORCE_SCALE;\n  if (i < controls.actinCount) {\n    // Effective clutch resistance to the added forces, strongest at the front.\n    // The original positional solver is otherwise unchanged; no force-free\n    // hydrodynamics or full focal-adhesion dynamics are implied.\n    let mobility = 1.0 / (1.0 + controls.substrateDrag * front_fraction(mechanical_snapshot[i].position));\n    actines[i].position += mobility * force;\n  } else {\n    var displacement=force;\n    if(deformable_nucleus()&&controls.nucleusCount<=64u&&is_nucleus(i-controls.actinCount)){return;}\n    if(deformable_nucleus() && is_nucleus(i-controls.actinCount)){\n      displacement*=min(1.0,0.15/max(length(displacement),1e-6));\n    }\n    membrane[i - controls.actinCount].position += displacement;\n  }\n}\n\n@compute @workgroup_size(WGSZ)\nfn draw_mechanical_links(@builtin(global_invocation_id) id: vec3u) {\n  let slot = id.x;\n  if (slot >= MOTOR_SLOTS + controls.membraneCount) { return; }\n  let link = mechanical_links[slot];\n  if (link.a == 0u) { return; }\n  let a = actines[link.a - 1u].position;\n  var b: vec2<f32>;\n  var color = 6.0;\n  if (slot < MOTOR_SLOTS) { b = actines[link.b - 1u].position; }\n  else { b = membrane[slot - MOTOR_SLOTS].position; color = 7.0; }\n  let d = distance(a, b);\n  for (var t = 0.0; t <= min(d, 24.0); t += 0.8) {\n    store_texture(parameter_fields, DEBUG, as_vec2i(mix(a, b, t / max(d, 0.01))), color);\n  }\n}\n";

/***/ }),

/***/ "./src/shaders/includes/bindings.wgsl":
/*!********************************************!*\
  !*** ./src/shaders/includes/bindings.wgsl ***!
  \********************************************/
/***/ ((module) => {

module.exports = "const GROUP_INDEX = 0;\n\nconst CANVAS = 0;\nconst CONTROLS = 1;\nconst INTERACTIONS = 2;\n\nconst INDEX = 3;\nconst SEGMENT_INDEX = 0;\nconst ACTIN_INDEX = 1;\nconst HEAD_INDEX = 2; // filament plus ends, written at the spot where they take up a monomer\nconst POLYMER_INDEX = 3; // filament actins, for their repulsion; branches nucleate on the interior ones\n\n\nconst STERIC_POTENTIAL = 4;\nconst STERIC_POTENTIAL_DIM = 3;\nconst STIGMERGYMONOMER = 0;\nconst STIGMERGYPOLYMER = 1;\nconst STIGMERGYMEMBRANE = 2;\n\nconst PARAMETER_FIELDS = 5;\nconst DEBUG = 0;\nconst CONNECTION_PROBABILITY = 1;\nconst RECENCY = 2;\n// second polymerization field, emitted by the front of the membrane: filaments there grow and also branch\nconst LAMELLIPODIUM = 3;\nconst G_ACTIN_COMPARTMENT = 4; // visualization mask only, not a transported concentration field\nconst ACTIN_AGE = 5; // visualization only; actual bead age, not a diffusing field\nconst CUP_SIGNAL = 6; // colony target assay: local receptor-engagement memory\n\nconst RANDOM = 6;\nconst MEMBRANE = 7;\nconst ACTIN = 8;\nconst CONNECTION_LOCKS = 9;\nconst TELEMETRY = 12;\nconst MECHANICAL_SNAPSHOT = 13;\nconst MECHANICAL_LINKS = 14;\nconst MECHANICAL_FORCES = 15;\n\nconst BINDING_INTERMEDIATE_TEXTURE = 10;\n\n\nconst MAX_SPROUT_SITES = 8;\n\n// TODO: maybe put elsewhere, but best place for now\n// Define the Controls struct matching TypeScript layout\nstruct Controls {    \n    membraneCount: u32,        // offset 0, size 4, align 4\n    actinCount: u32,           // offset 4, size 4, align 4\n    stiffness: f32,     // offset 8, size 4, align 4\n    foodNearbyThreshold: f32,     // offset 12, size 4, align 4\n    disconnection_probability: f32,          // offset 16, size 4, align 4\n    polymerRepulsion: f32,        // offset 20, size 4, align 4\n    steric_sampling_range: i32,// offset 24, size 4, align 4\n    actinCohesionRange: i32,   // offset 28, size 4, align 4\n    bindProb: f32,            // offset 32, size 4, align 4\n    bindLengthSaturation: u32,     // offset 36, size 4, align 4\n    actinStericForce: f32,                // offset 40, size 4, align 4\n    equilibrium_line_distance: f32,     // offset 44, size 4, align 4\n    bindLengthFloor: u32,     // offset 48, size 4, align 4\n    movementMode: u32,        // offset 52, size 4, align 4\n    monomerMembraneRepulsion: f32,    // offset 56, size 4, align 4\n    membraneStiffness: f32,           // offset 60, size 4, align 4\n    monomerOpacity: f32,              // offset 64\n    gActinField: u32,                 // offset 68: finite, well-mixed monomer reservoir\n    polymerizationPatchSize: f32,     // offset 72, size 4, align 4\n    membraneRestLength: f32,          // offset 76, size 4, align 4\n    sproutSites: array<vec4<f32>, MAX_SPROUT_SITES>, // offset 80, size 128, align 16\n    membraneSmoothing: f32,           // offset 208, size 4, align 4\n    areaConservation: f32,             // offset 212: imposed 2-D volume surrogate\n    polymerizationFieldDecay: f32,    // offset 216, size 4, align 4\n    membraneFlow: f32,                // offset 220, size 4, align 4\n    lamellipodiumStrength: f32,       // offset 224, size 4, align 4\n    lamellipodiumWidth: f32,          // offset 228, size 4, align 4\n    lamellipodiumFieldDecay: f32,     // offset 232, size 4, align 4\n    branchProbability: f32,           // offset 236, size 4, align 4\n    debranchProbability: f32,         // offset 240, size 4, align 4\n    actinBendStiffness: f32,          // offset 244, size 4, align 4\n    stericSelfNeighbors: u32,         // offset 248, size 4, align 4\n    myosinStrength: f32,              // offset 252\n    myosinSpeed: f32,                 // offset 256\n    membraneCoupling: f32,            // offset 260\n    substrateDrag: f32,               // offset 264\n    cortexPolymerization: f32,         // offset 268; optional basal cortical assembly\n    cueTarget: vec2<f32>,              // offset 272: world-space pointer cue\n    cueEnabled: u32,                   // offset 280\n    cueVersion: u32,                   // offset 284, applied input version for diagnostics\n    polarityMode: u32,                 // 288: persistent cell-centred vector\n    polarityTurnRate: f32,             // 292: radians per fixed step\n    rearTurnover: f32,                 // 296: extra aged-rear end loss probability\n    turnoverAge: f32,                  // 300: maturation scale in fixed steps\n    tetherTurnover: u32,               // 304: finite binding and unbound dwell\n    tetherOnRate: f32,                 // 308\n    tetherOffRate: f32,                // 312\n    tetherRecoverySteps: u32,          // 316\n    motorRearBias: f32,                // 320: age/rear activation weight\n    frontAlignment: f32,              // 324: initial filament orientation bias\n    tetherLoadOff: f32,                // 328: extension-dependent detachment\n    colourAge: u32,                    // 332: yellow young -> red old\n    contactSignal: f32,                // 336: polymerization field emitted where another cell's membrane is within reach (colony only; 0 = off)\n    referenceArea: f32,                // 340: area held by the area projection (colony); 0 = circle of the rest perimeter\n    nucleusCount: u32,                 // 344: nucleus vertices, the last ones of the membrane buffer (colony; 0 = none)\n    nucleusRadius: f32,                // 348\n    reach: u32,                        // 352: colony only; nonzero while a predator reaches for its prey with bundle 0\n    quiet: u32,                        // 356: colony only; nonzero for a cell at rest, which builds no bundles and draws back any it has\n    floating: f32,                     // 360: colony, cells at rest: how readily a push moves the whole cell; 0 = it only dents the membrane\n    rounding: f32,                     // 364: colony, cells without footing: share of the way to the disc of its area that the outline is moved each step; 0 = off\n    // Colony: links between the nuclear surface and the actin network (actomyosin.wgsl).\n    linkSpeed: f32,                    // 368: how much a link shortens per step; 0 = no such links\n    linkForce: f32,                    // 372: the most one link pulls\n    linkReach: f32,                    // 376: how far from the nuclear surface a link can bind a filament\n    linkMobility: f32,                 // 380: how far a unit of link force moves the nucleus in a step (a free bead moves 1)\n                               // Total size = 384 bytes, a multiple of 16.\n}\n";

/***/ }),

/***/ "./src/shaders/includes/buffers.wgsl":
/*!*******************************************!*\
  !*** ./src/shaders/includes/buffers.wgsl ***!
  \*******************************************/
/***/ ((module) => {

module.exports = "struct Segment {\n  id: u32,\n  subtype: u32,\n  position: vec2f,\n  orientation: vec2f,\n  tail: u32,\n  head: u32,\n  arc_length: f32,\n  age: f32, // bound-actin age in fixed steps; occupies the former padding word\n}\nconst FILOPODIAL_ACTIN = 24u;\n// Membrane subtype of a phagosome loop (colony): the plasma membrane is MEMBRANE, the nucleus 10.\nconst PHAGOSOME = 9u;\n\nfn is_disconnected(segment: Segment) -> bool {\n  return segment.tail == segment.id && segment.head == segment.id;\n}\n\nfn is_head(segment: Segment) -> bool {\n  return segment.tail != segment.id && segment.head == segment.id;\n}\n\nfn has_head(segment: Segment) -> bool {\n  return segment.head != segment.id;\n}\n\nfn is_tail(segment: Segment) -> bool {\n  return segment.tail == segment.id && segment.head != segment.id;\n}\n\nfn has_tail(segment: Segment) -> bool {\n  return segment.tail != segment.id;\n}\n\nfn is_end(segment: Segment) -> bool {\n  return segment.tail == segment.id || segment.head == segment.id;\n}\n\nfn has_connection(segment: Segment) -> bool {\n  return segment.tail != segment.id || segment.head != segment.id;\n}\n\nfn has_both_connections(segment: Segment) -> bool {\n  return segment.tail != segment.id && segment.head != segment.id;\n}\n\n// a branch hangs off the side of its mother filament: its tail points to the mother actin,\n// but the mother's head points along the mother filament, not back to the branch\nfn is_branch_root(idx: u32, segments: ptr<storage, array<Segment>, read_write>) -> bool {\n  let tail = segments[idx].tail;\n  return tail != idx && segments[tail].head != idx;\n}\n\nfn disconnect_from_head(idx: u32, segments: ptr<storage, array<Segment>, read_write>) {\n  let segment = segments[idx];\n\n  segments[segment.head].tail = segments[segment.head].id;\n  segments[idx].head = segment.id;\n}\n\nfn disconnect_from_tail(idx: u32, segments: ptr<storage, array<Segment>, read_write>) {\n  let segment = segments[idx];\n\n  segments[segment.tail].head = segments[segment.tail].id;\n  segments[idx].tail = segment.id;\n}\n";

/***/ }),

/***/ "./src/shaders/includes/enclosure.wgsl":
/*!*********************************************!*\
  !*** ./src/shaders/includes/enclosure.wgsl ***!
  \*********************************************/
/***/ ((module) => {

module.exports = "// Enclosure closure for a 2-D cell. Area projection is an imposed volume\n// surrogate, NOT a measurement of hydrostatic pressure. Contacts below are\n// kinematic nonpenetration constraints; the pre-existing steric coupling still\n// supplies the deformable-wall response.\n// Membrane edges run from each vertex to its `tail`, so one buffer may hold\n// several closed loops. Inner loops are oriented opposite to the outer loop:\n// the signed area is the cytoplasm area and their interior counts as outside.\nfn enclosure_slot() -> u32 { return controls.actinCount + controls.membraneCount; }\n// Colony predators: the last nucleusCount membrane vertices form the nucleus, an\n// inner loop kept as a rigid disc. Its centre is kept one slot after the cue.\nfn nucleus_start() -> u32 { return controls.membraneCount - controls.nucleusCount; }\nfn is_nucleus(i: u32) -> bool { return controls.nucleusCount > 0u && i >= nucleus_start(); }\nfn nucleus_slot() -> u32 { return enclosure_slot() + 2u; }\nfn reference_area() -> f32 {\n  // Colony cells state their area explicitly, so that membrane rest length above the\n  // circle value is slack (a membrane reservoir) rather than a larger cell.\n  if (controls.referenceArea > 0.0) { return controls.referenceArea; }\n  let circumference = f32(controls.membraneCount) * controls.membraneRestLength;\n  return circumference * circumference / (4.0 * PI);\n}\n\nconst ENCLOSURE_ROW_HEIGHT = 4.0;\nconst ENCLOSURE_ROW_CAPACITY = 256u;\nconst ENCLOSURE_ROW_STRIDE = 257u;\nfn row_base(row: u32) -> u32 { return enclosure_slot() + row * ENCLOSURE_ROW_STRIDE; }\n// Colony only: intercellular contact forces, then contact signals, one entry per membrane vertex.\nfn contact_base() -> u32 { return row_base(u32(ceil(f32(canvas.size.y) / ENCLOSURE_ROW_HEIGHT))); }\nfn assembly_source_base()->u32{return contact_base()+3u*controls.membraneCount+2u;}\nfn volume_weight_slot(i:u32)->u32{return contact_base()+2u*controls.membraneCount+i;}\nfn volume_mode_slot()->u32{return contact_base()+3u*controls.membraneCount+1u;}\nfn pressure_projection()->bool{\n  if(!exploratory_model()){return false;}\n  return atomicLoad(&mechanical_forces[volume_mode_slot()].y)!=0;\n}\n@compute @workgroup_size(256)\nfn measure_volume_mobility(@builtin(global_invocation_id) id:vec3u){\n  let i=id.x;if(!exploratory_model()||i>=controls.membraneCount){return;}\n  if(!pressure_projection()){atomicStore(&mechanical_forces[volume_weight_slot(i)].y,bitcast<i32>(-1.0));return;}\n  var weight=0.0;\n  if(membrane[i].subtype==MEMBRANE){\n    let p=membrane[i].position;var nearest2=9.0;\n    for(var j=0u;j<controls.membraneCount;j++){\n      if(membrane[j].subtype==MEMBRANE){continue;}\n      let a=membrane[j].position;let b=membrane[membrane[j].tail].position;\n      if(any(p<min(a,b)-3.0)||any(p>max(a,b)+3.0)){continue;}\n      let edge=b-a;let q=a+clamp(dot(p-a,edge)/max(dot(edge,edge),1e-12),0.0,1.0)*edge;\n      nearest2=min(nearest2,dot(p-q,p-q));\n    }\n    weight=smoothstep(0.75,3.0,sqrt(nearest2));\n  }\n  atomicStore(&mechanical_forces[volume_weight_slot(i)].y,bitcast<i32>(weight));\n}\nfn record_assembly_source(p:vec2f,value:f32,contact:bool){\n  let q=as_vec2i(p);\n  if(any(q<vec2i(0))||any(q>=canvas.size)){return;}\n  let slot=assembly_source_base()+u32(q.y*canvas.size.x+q.x);\n  atomicMax(&mechanical_forces[slot].x,bitcast<i32>(max(0.0,value)));\n  atomicMax(&mechanical_forces[slot].y,select(1,3,contact));\n}\n@compute @workgroup_size(16,16)\nfn clear_assembly_sources(@builtin(global_invocation_id) id:vec3u){\n  if(!exploratory_model()||any(id.xy>=vec2u(canvas.size))){return;}\n  let slot=assembly_source_base()+id.y*u32(canvas.size.x)+id.x;\n  atomicStore(&mechanical_forces[slot].x,0);atomicStore(&mechanical_forces[slot].y,0);\n}\n@compute @workgroup_size(16,16)\nfn resolve_assembly_sources(@builtin(global_invocation_id) id:vec3u){\n  if(!exploratory_model()||any(id.xy>=vec2u(canvas.size))){return;}\n  let slot=assembly_source_base()+id.y*u32(canvas.size.x)+id.x;\n  if(atomicLoad(&mechanical_forces[slot].y)==0){return;}\n  let value=bitcast<f32>(atomicLoad(&mechanical_forces[slot].x));\n  store_texture(parameter_fields,LAMELLIPODIUM,vec2i(id.xy),value);\n  store_texture(parameter_fields,CONNECTION_PROBABILITY,vec2i(id.xy),value);\n  store_texture(parameter_fields,CUP_SIGNAL,vec2i(id.xy),select(0.0,1.0,(atomicLoad(&mechanical_forces[slot].y)&2)!=0));\n}\nfn reaction_dilution() -> f32 {\n  // Fixed reference across cell sizes, so a smaller volume really increases\n  // concentration-dependent supply instead of redefining its reference rate.\n  return (1024.0 * 1024.0 / (4.0 * PI)) / max(1.0, mechanical_snapshot[enclosure_slot()].orientation.x);\n}\n\nvar<workgroup> row_count:atomic<u32>;\n@compute @workgroup_size(64)\nfn build_enclosure_rows(@builtin(workgroup_id) group:vec3u,@builtin(local_invocation_index) tid:u32) {\n  let row = group.x;\n  let rows = u32(ceil(f32(canvas.size.y) / ENCLOSURE_ROW_HEIGHT));\n  if (row >= rows || controls.gActinField == 0u) { return; }\n  let low = f32(row) * ENCLOSURE_ROW_HEIGHT;\n  let high = low + ENCLOSURE_ROW_HEIGHT;\n  if(tid==0u){atomicStore(&row_count,0u);}workgroupBarrier();\n  for (var i = tid; i < controls.membraneCount; i+=64u) {\n    let a = membrane[i].position;\n    let b = membrane[membrane[i].tail].position;\n    if (max(a.y, b.y) >= low && min(a.y, b.y) <= high && any(a != b)) {\n      let count=atomicAdd(&row_count,1u);\n      if (count < ENCLOSURE_ROW_CAPACITY) {\n        atomicStore(&mechanical_forces[row_base(row) + 1u + count].x, i32(i));\n        // The whole units that the edge lies between in x, so that most edges of a row are passed\n        // over without their vertices being read.\n        let left = u32(clamp(floor(min(a.x, b.x)), 0.0, 65535.0));\n        let right = u32(clamp(ceil(max(a.x, b.x)), 0.0, 65535.0));\n        atomicStore(&mechanical_forces[row_base(row) + 1u + count].y, i32(left | (right << 16u)));\n      }\n    }\n  }\n  // Overflow is explicit: callers fall back to the complete polygon. No edge\n  // or selected collision case is discarded to meet a performance target.\n  workgroupBarrier();\n  if(tid==0u){atomicStore(&mechanical_forces[row_base(row)].x,i32(atomicLoad(&row_count)));}\n}\n\nfn inside_membrane(p: vec2<f32>) -> bool {\n  var inside = false;\n  let row = i32(floor(p.y / ENCLOSURE_ROW_HEIGHT));\n  var count = controls.membraneCount;\n  var shortlist = false;\n  if (row >= 0 && p.y < f32(canvas.size.y)) {\n    let found = u32(atomicLoad(&mechanical_forces[row_base(u32(row))].x));\n    if (found <= ENCLOSURE_ROW_CAPACITY) { count = found; shortlist = true; }\n  }\n  for (var k = 0u; k < count; k++) {\n    var i = k;\n    if (shortlist) {\n      // an edge that ends left of the point cannot be met by the ray to its right\n      if (f32(u32(atomicLoad(&mechanical_forces[row_base(u32(row)) + 1u + k].y)) >> 16u) < p.x) { continue; }\n      i = u32(atomicLoad(&mechanical_forces[row_base(u32(row)) + 1u + k].x));\n    }\n    let a = membrane[i].position;\n    let b = membrane[membrane[i].tail].position;\n    if ((a.y > p.y) != (b.y > p.y)) {\n      let x = a.x + (p.y - a.y) * (b.x - a.x) / (b.y - a.y);\n      if (p.x < x) { inside = !inside; }\n    }\n  }\n  return inside;\n}\n\nvar<workgroup> area_sums:array<vec4f,64>;\nvar<workgroup> outline_sums:array<vec4f,64>;\nvar<workgroup> bound_lows:array<vec2f,64>;\nvar<workgroup> bound_highs:array<vec2f,64>;\nvar<workgroup> volume_norms:array<f32,64>;\n@compute @workgroup_size(64)\nfn measure_enclosure(@builtin(local_invocation_index) tid:u32) {\n  let n = controls.membraneCount;\n  // Relative coordinates avoid cancellation when the cell translates.\n  let origin = membrane[0].position;\n  var area2 = 0.0;\n  var moment = vec2<f32>(0.0);\n  // The outer plasma loop only: exclude all internal compartments.\n  var outline2 = 0.0;\n  var outlineMoment = vec2<f32>(0.0);\n  var low = origin;\n  var high = origin;\n  var volumeNorm=0.0;\n  var phagosomes=0.0;\n  for (var i = tid; i < n; i+=64u) {\n    low = min(low, membrane[i].position);\n    high = max(high, membrane[i].position);\n    let a = membrane[i].position - origin;\n    let b = membrane[membrane[i].tail].position - origin;\n    let weight = cross2(a, b);\n    area2 += weight;\n    moment += (a + b) * weight;\n    if (membrane[i].subtype==MEMBRANE) { outline2 += weight; outlineMoment += (a + b) * weight; }\n    if(membrane[i].subtype==PHAGOSOME){phagosomes+=1.0;}\n    if(exploratory_model()&&membrane[i].subtype==MEMBRANE){\n      let gradient=0.5*perpendicular(membrane[membrane[i].head].position-membrane[membrane[i].tail].position);\n      volumeNorm+=max(0.0,bitcast<f32>(atomicLoad(&mechanical_forces[volume_weight_slot(i)].y)))*dot(gradient,gradient);\n    }\n  }\n  area_sums[tid]=vec4f(area2,moment,phagosomes);outline_sums[tid]=vec4f(outline2,outlineMoment,0);\n  bound_lows[tid]=low;bound_highs[tid]=high;volume_norms[tid]=volumeNorm;workgroupBarrier();\n  for(var hop=32u;hop>0u;hop/=2u){\n    if(tid<hop){\n      area_sums[tid]+=area_sums[tid+hop];outline_sums[tid]+=outline_sums[tid+hop];\n      bound_lows[tid]=min(bound_lows[tid],bound_lows[tid+hop]);bound_highs[tid]=max(bound_highs[tid],bound_highs[tid+hop]);\n      volume_norms[tid]+=volume_norms[tid+hop];\n    }workgroupBarrier();\n  }\n  if(tid!=0u){return;}\n  if(exploratory_model()){atomicStore(&mechanical_forces[volume_mode_slot()].y,select(0,1,area_sums[0].w>0.0));}\n  area2=area_sums[0].x;moment=area_sums[0].yz;outline2=outline_sums[0].x;outlineMoment=outline_sums[0].yz;\n  low=bound_lows[0];high=bound_highs[0];\n  let area = abs(area2) * 0.5;\n  var center = origin;\n  var scale = 1.0;\n  if (area > 1.0) {\n    // The centroid of a region lies within the bounds of its outline. A membrane that has folded\n    // over itself can put the formula far outside them; keep the result inside.\n    // A cell that is held round (see project_enclosure_area) is centred on its outline, not on its\n    // cytoplasm: centred on the cytoplasm, the outline moved away from an off-centre nucleus at every\n    // step, and the cell drifted across the dish.\n    if (controls.rounding > 0.0 && abs(outline2) > 2.0) { center = clamp(center + outlineMoment / (3.0 * outline2), low, high); }\n    else { center = clamp(center + moment / (3.0 * area2), low, high); }\n    // At most 3% per step, and none at all when the measurement is more than a third off: that is\n    // a membrane folded over itself, which no rescaling repairs. Unbounded, the correction threw\n    // such a cell across the dish; bounded only per step, it blew it up over a hundred steps.\n    var ratio = reference_area() / area;\n    if(exploratory_model()){\n      let outlineArea=abs(outline2)*0.5;\n      let innerArea=max(0.0,outlineArea-area);\n      ratio=(reference_area()+innerArea)/max(1.0,outlineArea);\n    }\n    if (controls.areaConservation > 0.0 && ratio > 0.66 && ratio < 1.5) { scale = clamp(sqrt(ratio), 0.97, 1.03); }\n  }\n  if(pressure_projection()){\n    scale=0.0;\n    let ratio=reference_area()/max(area,1.0);\n    if(controls.areaConservation>0.0&&ratio>0.66&&ratio<1.5&&volume_norms[0]>1e-8){\n      scale=(reference_area()-area)/volume_norms[0];\n    }\n  }\n  mechanical_snapshot[enclosure_slot()].position = center;\n  mechanical_snapshot[enclosure_slot()].orientation = vec2<f32>(area, scale);\n  mechanical_snapshot[enclosure_slot()].head = bitcast<u32>(low.x);\n  mechanical_snapshot[enclosure_slot()].tail = bitcast<u32>(high.x);\n  mechanical_snapshot[enclosure_slot()].attached = bitcast<u32>(low.y);\n  mechanical_snapshot[enclosure_slot()].unused = bitcast<u32>(high.y);\n}\n\nfn apply_enclosure_area(i:u32,pressureOnly:bool) {\n  if (i >= controls.membraneCount || controls.areaConservation <= 0.0) { return; }\n  let geometry = mechanical_snapshot[enclosure_slot()];\n  if(pressure_projection()){\n    if(membrane[i].subtype!=MEMBRANE){return;}\n    // Area-constraint pressure acts on free plasma boundary. Inner contacts are\n    // protected instead of being crossed by a global affine rescaling.\n    let p=mechanical_snapshot[controls.actinCount+i].position;\n    let head=mechanical_snapshot[controls.actinCount+membrane[i].head].position;\n    let tail=mechanical_snapshot[controls.actinCount+membrane[i].tail].position;\n    let gradient=0.5*perpendicular(head-tail);\n    let weight=bitcast<f32>(atomicLoad(&mechanical_forces[volume_weight_slot(i)].y));\n    var displacement=geometry.orientation.y*weight*gradient;\n    displacement*=min(1.0,0.3/max(length(displacement),1e-8));\n    membrane[i].position=p+displacement;\n    return;\n  }\n  if(pressureOnly){return;}\n  if(exploratory_model()&&membrane[i].subtype!=MEMBRANE){\n    var centre=vec2f(0);var v=nucleus_start();\n    for(var k=0u;k<controls.nucleusCount;k++){centre+=mechanical_snapshot[controls.actinCount+v].position;v=membrane[v].tail;}\n    centre/=f32(max(1u,controls.nucleusCount));\n    membrane[i].position=mechanical_snapshot[controls.actinCount+i].position+(centre-geometry.position)*(geometry.orientation.y-1.0);\n    return;\n  }\n  // Uniform scaling about the CURRENT area centroid changes area but does not\n  // prescribe a centroid destination or a direction of translation.\n  var p = geometry.position + (membrane[i].position - geometry.position) * geometry.orientation.y;\n  // Imposed, colony only: a cell without footing (a resting cell, or remains in a phagosome) is held\n  // round. Each step its outline moves `rounding` of the way to the disc of its area around its\n  // centroid. This stands for surface tension. The rope-like membrane above only resists stretching,\n  // and with the uniform scaling it rounds an oval by a few percent in a hundred steps, so that a\n  // steady push from one side draws such a cell out into a needle.\n  if (controls.rounding > 0.0 && membrane[i].subtype == MEMBRANE && !is_nucleus(i)) {\n    let offset = p - geometry.position;\n    let distance = length(offset);\n    var disc = reference_area() / PI;\n    if (controls.nucleusCount > 0u) { disc += controls.nucleusRadius * controls.nucleusRadius; }\n    if (distance > 1e-4) { p = mix(p, geometry.position + offset * (sqrt(disc) / distance), controls.rounding); }\n  }\n  membrane[i].position = p;\n}\n@compute @workgroup_size(WGSZ)\nfn project_enclosure_area(@builtin(global_invocation_id) id:vec3u){apply_enclosure_area(id.x,false);}\n@compute @workgroup_size(WGSZ)\nfn project_enclosure_pressure(@builtin(global_invocation_id) id:vec3u){apply_enclosure_area(id.x,true);}\n\n@compute @workgroup_size(WGSZ)\nfn project_rounded_volume(@builtin(global_invocation_id) id:vec3u){\n  let i=id.x;\n  if(i>=controls.membraneCount||controls.rounding<=0.0||controls.areaConservation<=0.0||exploratory_model()){return;}\n  let geometry=mechanical_snapshot[enclosure_slot()];\n  // Rounding a deformed passive target after scaling changed its area again.\n  // Correct that measured error without applying a second rounding operation.\n  membrane[i].position=geometry.position+(membrane[i].position-geometry.position)*geometry.orientation.y;\n}\n@compute @workgroup_size(WGSZ)\nfn contain_filament_points(@builtin(global_invocation_id) id: vec3u) {\n  let idx = id.x;\n  if (idx >= controls.actinCount || controls.gActinField == 0u || is_disconnected(actines[idx])) { return; }\n  let p = actines[idx].position;\n  if (inside_membrane(p)) { return; }\n  atomicAdd(&telemetry[TELEMETRY_POINT_CONTACTS], 1u);\n  var best_distance = 1e30;\n  var best = p;\n  var best_a = p;\n  var best_b = p;\n  for (var i = 0u; i < controls.membraneCount; i++) {\n    let a = membrane[i].position;\n    let b = membrane[membrane[i].tail].position;\n    let edge = b - a;\n    let t = clamp(dot(p - a, edge) / max(dot(edge, edge), 1e-12), 0.0, 1.0);\n    let q = a + t * edge;\n    let d = dot(p - q, p - q);\n    if (d < best_distance && dot(edge, edge) > 1e-12) {\n      best_distance = d; best = q; best_a = a; best_b = b;\n    }\n  }\n  let inward = normalize_safely(perpendicular(best_b - best_a));\n  var q = best + 0.1 * inward;\n  // At a concave vertex, move toward the selected edge's interior before\n  // applying the small inward inset. Reject neither mass nor connectivity.\n  for (var k = 0u; k < 8u && !inside_membrane(q); k++) {\n    best = mix(best, (best_a + best_b) * 0.5, 0.5);\n    q = best + inward * (0.1 / f32(k + 2u));\n  }\n  actines[idx].position = q;\n}\n\n// A filament bond that cuts through the nucleus. Drawing the bead at the head of such a bond back\n// to the near side, which is right for a bond that leaves the cell, is wrong round an obstacle\n// inside it: the next bond then crosses, and bead by bead a whole filament that lay round the\n// nucleus is dragged to one side of it (37 units in one repair). The nucleus is an exact disc, so\n// the bond is treated as a segment that must clear a circle: both of its beads move outward, each\n// by its share, and nothing cascades.\n// Returns the displacement of one end of the bond a-b: of b if `head`, else of a.\nconst NUCLEUS_BOND_GAP = 0.3;\nfn clear_of_nucleus(a: vec2<f32>, b: vec2<f32>, head: bool) -> vec2<f32> {\n  let centre = mechanical_snapshot[nucleus_slot()].position;\n  let clear = controls.nucleusRadius + NUCLEUS_BOND_GAP;\n  let bond = b - a;\n  let t = clamp(dot(centre - a, bond) / max(dot(bond, bond), 1e-8), 0.0, 1.0);\n  let offset = a + t * bond - centre;\n  let gap = length(offset);\n  if (gap >= clear) { return vec2<f32>(0.0); }\n  var outward = offset / max(gap, 1e-6);\n  if (gap < 1e-4) { outward = normalize_safely(perpendicular(bond)); }\n  // the least movement of the two ends that puts the nearest point of the bond on the circle\n  let share = select(1.0 - t, t, head);\n  return outward * (clear - gap) * share / max(t * t + (1.0 - t) * (1.0 - t), 1e-6);\n}\n\n// Where along the segment from a to a + delta the membrane edge from c to c + edge crosses it; 2 if it does not.\nfn crossing_at(c: vec2<f32>, edge: vec2<f32>, a: vec2<f32>, delta: vec2<f32>) -> f32 {\n  let denominator = cross2(delta, edge);\n  if (abs(denominator) < 1e-8) { return 2.0; }\n  let t = cross2(c - a, edge) / denominator;\n  let u = cross2(c - a, delta) / denominator;\n  return select(2.0, t, t > 1e-5 && t < 1.0 && u >= 0.0 && u <= 1.0);\n}\n// The first membrane edge that each of the segments a-b and b-c crosses, the nucleus apart (it has\n// its own rule, clear_of_nucleus), and how far along the segment that is (1 if none). One pass over\n// the edges of the rows that the two segments span.\nstruct Crossings { first: f32, firstEdge: u32, second: f32, secondEdge: u32 }\nfn first_crossings(a: vec2<f32>, b: vec2<f32>, c: vec2<f32>) -> Crossings {\n  var found = Crossings(1.0, 0u, 1.0, 0u);\n  let bottom = min(a.y, min(b.y, c.y));\n  let top = max(a.y, max(b.y, c.y));\n  let left = min(a.x, min(b.x, c.x));\n  let right = max(a.x, max(b.x, c.x));\n  let low = i32(floor(bottom / ENCLOSURE_ROW_HEIGHT));\n  let high = i32(floor(top / ENCLOSURE_ROW_HEIGHT));\n  // Rows cost little here, because most of their edges are passed over by their span in x. The\n  // complete polygon is the fallback for a row that overflowed and for segments off the canvas.\n  var shortlist = low >= 0 && top < f32(canvas.size.y) && high - low <= 15;\n  if (shortlist) {\n    for (var row = low; row <= high; row++) {\n      shortlist = shortlist && u32(atomicLoad(&mechanical_forces[row_base(u32(row))].x)) <= ENCLOSURE_ROW_CAPACITY;\n    }\n  }\n  let batches = select(1u, u32(high - low + 1), shortlist);\n  for (var batch = 0u; batch < batches; batch++) {\n    var count = controls.membraneCount;\n    var base = 0u;\n    if (shortlist) {\n      base = row_base(u32(low) + batch);\n      count = u32(atomicLoad(&mechanical_forces[base].x));\n    }\n    for (var k = 0u; k < count; k++) {\n      var i = k;\n      if (shortlist) {\n        let span = u32(atomicLoad(&mechanical_forces[base + 1u + k].y));\n        if (f32(span >> 16u) < left || f32(span & 65535u) > right) { continue; }\n        i = u32(atomicLoad(&mechanical_forces[base + 1u + k].x));\n      }\n      // Exploration can deform the nucleus: use its actual loop, not the legacy disc shortcut.\n      if (is_nucleus(i) && !exploratory_model()) { continue; }\n      let start = membrane[i].position;\n      let edge = membrane[membrane[i].tail].position - start;\n      let t = crossing_at(start, edge, a, b - a);\n      if (t < found.first) { found.first = t; found.firstEdge = i; }\n      let u = crossing_at(start, edge, b, c - b);\n      if (u < found.second) { found.second = u; found.secondEdge = i; }\n    }\n  }\n  return found;\n}\n\n// A filament bond that cuts through a membrane with both of its beads in the cytoplasm. This is\n// what a filament looks like when a phagosome is moved into it, or where the outline bulges inward\n// round a prey: the filament lies round the bulge like a string round a ball, and each bond cuts\n// off a sliver. Drawing the head of such a bond back along the bond puts the next bond across the\n// bulge, and bead by bead the filament is gathered at one point (a bead moved up to 30 units in a\n// step). Instead the bond is moved sideways, both beads by their share, just past the sliver.\n// The sliver is found by walking the loop from the edge that the bond crosses: every further edge\n// that crosses the bond ends one stretch of membrane and starts the next, alternately on the two\n// sides of the bond. Of the two sides the one that reaches less far from the bond, within the\n// bond's own span, is the sliver. At most LOOP_BOND_STEP per pass; a deep cut takes several.\n// `fits` says whether this can be done: not if one of the beads is outside the cytoplasm (an odd\n// number of crossings), not if either bead would pass through a membrane on its way, and not if the\n// bond, moved all the way, would still cut one. That is so in a neck narrower than the move and\n// where a membrane is crumpled; there the caller draws the head back as it does at the outline.\n// Both beads of a bond work this out from the same snapshot and so agree.\nconst LOOP_BOND_GAP = 0.1;\nconst LOOP_BOND_STEP = 1.0;\nstruct Sideways { tail: vec2<f32>, head: vec2<f32>, fits: bool, projected: bool }\nfn slide_contact_step(p:vec2f,displacement:vec2f)->vec2f{\n  var d=displacement;\n  for(var k=0u;k<2u;k++){\n    let hit=first_crossings(p,p+d,p+d);\n    if(hit.first>=1.0){return d;}\n    let edge=membrane[membrane[hit.firstEdge].tail].position-membrane[hit.firstEdge].position;\n    let safe=max(0.0,hit.first-0.01/max(length(d),0.01));\n    let remaining=d*(1.0-hit.first);\n    // Frictionless unilateral contact: retain tangential motion rather than\n    // pinning a bead when its proposed normal displacement is blocked.\n    d=d*safe+edge*dot(remaining,edge)/max(dot(edge,edge),1e-12);\n  }\n  let hit=first_crossings(p,p+d,p+d).first;\n  if(hit<1.0){d*=max(0.0,hit-0.01/max(length(d),0.01));}\n  return d;\n}\nfn clear_of_loop(a: vec2<f32>, b: vec2<f32>, crossing: u32) -> Sideways {\n  let bond = b - a;\n  let squared = max(dot(bond, bond), 1e-8);\n  let normal = perpendicular(bond) / sqrt(squared);\n  var depth = array<f32, 2>(0.0, 0.0);\n  var along = array<f32, 2>(0.5, 0.5);\n  var side = array<f32, 2>(0.0, 0.0);\n  var peak = array<vec2f,2>(a,a);\n  var stretch = 0u;\n  var crossings = 1u;\n  var entered = true;\n  var v = membrane[crossing].tail;\n  for (var k = 0u; k < controls.membraneCount; k++) {\n    let here = membrane[v].position;\n    let leaves = v == crossing || crossing_at(here, membrane[membrane[v].tail].position - here, a, bond) < 1.5;\n    let s = dot(here - a, bond) / squared;\n    let h = dot(here - a, normal);\n    // within the span of the bond, or next to a crossing (a short stretch may have no vertex within the span)\n    if (((s >= 0.0 && s <= 1.0) || entered || leaves) && abs(h) > depth[stretch]) {\n      depth[stretch] = abs(h);\n      along[stretch] = clamp(s, 0.0, 1.0);\n      side[stretch] = sign(h);\n      peak[stretch] = here;\n    }\n    if (v == crossing) { break; }\n    if (leaves) { stretch = 1u - stretch; crossings++; }\n    entered = leaves;\n    v = membrane[v].tail;\n  }\n  var result = Sideways(vec2<f32>(0.0), vec2<f32>(0.0), false, false);\n  if (crossings % 2u == 1u) { return result; }\n  let chosen = select(1u, 0u, depth[0] <= depth[1]);\n  let t = along[chosen];\n  let whole = depth[chosen] + LOOP_BOND_GAP <= LOOP_BOND_STEP;\n  let push = normal * side[chosen] * min(depth[chosen] + LOOP_BOND_GAP, LOOP_BOND_STEP) / max(t * t + (1.0 - t) * (1.0 - t), 1e-6);\n  result.tail = push * (1.0 - t);\n  result.head = push * t;\n  if(exploratory_model()){\n    // One endpoint may be pinned against a different side of a concave fold.\n    // Clip its path locally instead of rejecting the other endpoint's free\n    // correction too. Deep overlaps still resolve over bounded passes.\n    result.tail=slide_contact_step(a,result.tail);\n    result.head=slide_contact_step(b,result.head);\n  }\n  // the way of the tail and then the bond where it would lie; the way of the head\n  let there = first_crossings(a, a + result.tail, b + result.head);\n  result.fits = there.first >= 1.0 && (!whole || there.second >= 1.0) && first_crossings(b, b + result.head, b + result.head).first >= 1.0;\n  if(exploratory_model()&&!result.fits&&there.first>=1.0&&\n     first_crossings(b,b+result.head,b+result.head).first>=1.0){\n    let corrected=b+result.head-a-result.tail;\n    let remaining=abs(cross2(corrected,peak[chosen]-a-result.tail))/max(length(corrected),1e-8);\n    // A clipped endpoint can prevent a full one-pass solution. Accept only a\n    // strict reduction of the limiting overlap; keep both endpoint paths clear.\n    if(remaining+0.0001<depth[chosen]){result.fits=true;}\n  }\n  if(!result.fits && exploratory_model()){\n    // A shallow fold next to the tail can block the sideways correction. The\n    // legacy fallback always pulled the HEAD to the tail, collapsing a 25-unit\n    // bond for a 0.2-unit crossing. Project the nearer endpoint past the shallow\n    // overlap instead, only if the complete corrected bond fits. This is the\n    // same numerical unilateral-contact projection, not filament severing.\n    let length=sqrt(squared);\n    let forward=first_crossings(a,b,b).first;\n    let reverse=first_crossings(b,a,a).first;\n    let tailMove=1.0-reverse+LOOP_BOND_GAP/length;\n    let headMove=1.0-forward+LOOP_BOND_GAP/length;\n    if(tailMove<headMove && tailMove*length<=LOOP_BOND_STEP){\n      let candidate=a+bond*tailMove;\n      if(inside_membrane(candidate) && first_crossings(candidate,b,b).first>=1.0){\n        result=Sideways(candidate-a,vec2f(0),true,true);\n      }\n    }else if(headMove*length<=LOOP_BOND_STEP){\n      let candidate=b-bond*headMove;\n      if(inside_membrane(candidate) && first_crossings(a,candidate,candidate).first>=1.0){\n        result=Sideways(vec2f(0),candidate-b,true,true);\n      }\n    }\n  }\n  return result;\n}\n\n// Each bead looks at its two bonds. Where a bond cuts the nucleus, or a membrane with both of its\n// beads in the cytoplasm, the bead takes its share of moving the bond clear (clear_of_nucleus,\n// clear_of_loop). Where that cannot be done, or the bond to its tail leaves the cytoplasm, the bead\n// is drawn back along that bond to the near side of the membrane. Whatever the bead is moved by,\n// the step is cut short where it would carry the bead through a membrane: a phagosome can lie\n// against the nucleus, and a bead pushed off the one must not land in the other.\nfn joint_corner_projection(a:vec2f,p:vec2f,c:vec2f,edge:u32)->vec4f{\n  var best=vec4f(p,1e20,0);\n  var v=edge;\n  for(var corner=0u;corner<2u;corner++){\n    let q=membrane[v].position;\n    if(distance(q,p)<=1.1){\n      let before=normalize_safely(perpendicular(q-membrane[membrane[v].head].position));\n      let after=normalize_safely(perpendicular(membrane[membrane[v].tail].position-q));\n      let middle=normalize_safely(before+after);\n      let directions=array<vec2f,4>(before,after,middle,-middle);\n      for(var k=0u;k<4u;k++){\n        let candidate=q+LOOP_BOND_GAP*directions[k];let delta=candidate-p;let d=dot(delta,delta);\n        if(d>LOOP_BOND_STEP*LOOP_BOND_STEP||d>=best.z||!inside_membrane(candidate)){continue;}\n        let cuts=first_crossings(a,candidate,c);\n        if(cuts.first>=1.0&&cuts.second>=1.0){best=vec4f(candidate,d,1);}\n      }\n    }\n    v=membrane[v].tail;\n  }\n  return best;\n}\n@compute @workgroup_size(WGSZ)\nfn contain_filament_bonds(@builtin(global_invocation_id) id: vec3u) {\n  let idx = id.x;\n  if (idx >= controls.actinCount || controls.gActinField == 0u) { return; }\n  let bead = mechanical_snapshot[idx];\n  if (bead.attached == 0u) { return; }\n  let p = bead.position;\n  // a bead without a tail or a head has itself there, which makes that bond a point\n  let a = mechanical_snapshot[bead.tail].position;\n  let c = mechanical_snapshot[bead.head].position;\n  var aside = vec2<f32>(0.0);\n  if (controls.nucleusCount > 0u && !exploratory_model()) {\n    if (bead.tail != idx) { aside += clear_of_nucleus(a, p, true); }\n    if (bead.head != idx) { aside += clear_of_nucleus(p, c, false); }\n  }\n  let cut = first_crossings(a, p, c);\n  if(exploratory_model() && (cut.first<1.0||cut.second<1.0)){\n    // Repair the joint, not one bond at a time: otherwise a shallow fold can\n    // toggle the same bead between its incoming and outgoing bonds indefinitely.\n    var candidate=vec4f(p,1e20,0);\n    if(cut.first<1.0){candidate=joint_corner_projection(a,p,c,cut.firstEdge);}\n    if(cut.second<1.0){\n      let other=joint_corner_projection(a,p,c,cut.secondEdge);\n      if(other.z<candidate.z){candidate=other;}\n    }\n    if(candidate.w>0.0){actines[idx].position=candidate.xy;return;}\n  }\n  if (cut.first < 1.0) {\n    atomicAdd(&telemetry[TELEMETRY_BOND_CONTACTS], 1u);\n    let sideways = clear_of_loop(a, p, cut.firstEdge);\n    if(sideways.projected && any(sideways.head!=vec2f(0))){\n      actines[idx].position=p+sideways.head;return;\n    }\n    if (!sideways.fits) {\n      let delta = p - a;\n      let candidate = a + delta * max(0.0, cut.first - 0.1 / max(length(delta), 0.1));\n      // The legacy head-to-tail fallback can jump across a whole cell and\n      // stretch the next bond, propagating a collapse down the filament.\n      // Exploratory contact correction is local, including its fallback.\n      if(exploratory_model() && distance(candidate,p)>LOOP_BOND_STEP){return;}\n      actines[idx].position = candidate;\n      return;\n    }\n    aside += sideways.head;\n  }\n  if (cut.second < 1.0) {\n    let sideways = clear_of_loop(p, c, cut.secondEdge);\n    if(sideways.projected && any(sideways.tail!=vec2f(0))){\n      actines[idx].position=p+sideways.tail;return;\n    }\n    if (sideways.fits) { aside += sideways.tail; }\n  }\n  if (all(aside == vec2<f32>(0.0))) { return; }\n  let stop = first_crossings(p, p + aside, p + aside).first;\n  actines[idx].position = p + aside * select(1.0, max(0.0, stop - 0.1 / max(length(aside), 0.1)), stop < 1.0);\n}\n\n@compute @workgroup_size(16, 16)\nfn draw_reservoir_compartment(@builtin(global_invocation_id) id: vec3u) {\n  let p = vec2<i32>(id.xy);\n  if (any(p >= canvas.size)) { return; }\n  let geometry = mechanical_snapshot[enclosure_slot()];\n  let q = vec2<f32>(p) + 0.5;\n  var fill = 0.0;\n  if (controls.gActinField != 0u && q.x >= bitcast<f32>(geometry.head) && q.x <= bitcast<f32>(geometry.tail) &&\n      q.y >= bitcast<f32>(geometry.attached) && q.y <= bitcast<f32>(geometry.unused)) {\n    fill = select(0.0, 1.0, inside_membrane(q));\n    // Nucleus pixels are 2 plus their stain (0..1), for the microscope view.\n    if (controls.nucleusCount > 0u && fill == 0.0) {\n      let offset = q - mechanical_snapshot[nucleus_slot()].position;\n      if(deformable_nucleus()){\n        if(all(abs(offset)<=mechanical_snapshot[nucleus_slot()].orientation+1.0)){\n          var nuclear=false;\n          for(var v=nucleus_start();v<controls.membraneCount;v++){\n            let a=membrane[v].position;let b=membrane[membrane[v].tail].position;\n            if((a.y>q.y)!=(b.y>q.y) && q.x<a.x+(q.y-a.y)*(b.x-a.x)/(b.y-a.y)){nuclear=!nuclear;}\n          }\n          if(nuclear){fill=2.0;}\n        }\n      }else if (length(offset) < controls.nucleusRadius) { fill = 2.0 + nucleus_stain(offset); }\n    }\n  }\n  store_texture(parameter_fields, G_ACTIN_COMPARTMENT, p, fill);\n}\n\nfn stain_hash(p: vec2<f32>) -> f32 {\n  var q = fract(vec3<f32>(p.x, p.y, p.x) * 0.1031);\n  q += dot(q, q.yzx + 33.33);\n  return fract((q.x + q.y) * q.z);\n}\nfn stain_noise(p: vec2<f32>) -> f32 {\n  let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);\n  return mix(mix(stain_hash(i), stain_hash(i + vec2<f32>(1, 0)), w.x), mix(stain_hash(i + vec2<f32>(0, 1)), stain_hash(i + vec2<f32>(1, 1)), w.x), w.y);\n}\n// Display only: an illustrative chromatin texture with a denser periphery and\n// nucleoli, fixed to the disc so that it moves with it. Not simulated structure.\nfn nucleus_stain(offset: vec2<f32>) -> f32 {\n  let radius = controls.nucleusRadius;\n  let d = length(offset);\n  let seed = f32(canvas.key.x % 997u);\n  // peripheral chromatin, clumps, and two nucleoli\n  var stain = 0.38 + 0.32 * smoothstep(radius - 3.5, radius - 1.2, d);\n  stain += 0.36 * (stain_noise(offset * 0.75 + seed) - 0.5) + 0.2 * (stain_noise(offset * 1.7 - seed) - 0.5);\n  let a = seed * 2.39;\n  let first = 0.3 * radius * vec2<f32>(cos(a), sin(a));\n  let second = 0.42 * radius * vec2<f32>(cos(a + 2.4), sin(a + 2.4));\n  stain += 0.45 * (1.0 - smoothstep(0.9, 2.0, distance(offset, first)));\n  stain += 0.3 * (1.0 - smoothstep(0.5, 1.4, distance(offset, second)));\n  // soft outer pixel, so the outline is not stepped\n  stain *= mix(0.45, 1.0, smoothstep(radius, radius - 1.0, d));\n  return clamp(stain, 0.0, 0.99);\n}\n";

/***/ }),

/***/ "./src/shaders/includes/random.wgsl":
/*!******************************************!*\
  !*** ./src/shaders/includes/random.wgsl ***!
  \******************************************/
/***/ ((module) => {

module.exports = "@group(GROUP_INDEX) @binding(RANDOM)  \n  var<storage, read_write> randomBuffer : array<vec4<u32>>;\n\nfn threefry_2x32(idx: u32) -> vec4<u32> {\n\n    let R: array<u32, 8> = array<u32, 8>(13, 15, 26, 6, 17, 29, 16, 24);\n    let C: u32 = 0x1BD11BDAu;\n\n    var state = randomBuffer[idx];\n  \n    state.x += canvas.key.x;\n    state.y += canvas.key.y;\n    state.z += canvas.key.x ^ C;\n    state.w += canvas.key.y ^ C;\n\n    for (var i = 0u; i < 8u; i++) {\n        state.x += state.z;\n        state.y += state.w;\n        state.z ^= state.x;\n        state.w ^= state.y;\n        state.z = (state.zw.x >> R[i]) | (state.zw.x << (32u - R[i]));\n        state.w = (state.zw.y >> R[i]) | (state.zw.y << (32u - R[i]));\n\n        if (i % 4u == 3u) {\n            state = vec4<u32>(state.z, state.w, state.x, state.y);\n        }\n    }\n    randomBuffer[idx] = state;\n    return state;\n}\n\nfn random_uniform(thread_id: u32) -> f32 {\n    return random_uniform_buffer(thread_id).x;\n}\n\nconst UINT32_MAX: f32 = 4294967296.0;\nfn random_uniform_buffer(thread_id: u32) -> vec4<f32> {\n\n    let random_values = threefry_2x32(thread_id);\n    return vec4<f32>(random_values) / UINT32_MAX;\n}\n\nfn random_uniform_texture(thread_id: vec2<u32>) -> vec4<f32> {\n\n    let random_values = threefry_2x32(thread_id.x + thread_id.y * u32(canvas.size.x));\n    return vec4<f32>(random_values) / UINT32_MAX;\n}";

/***/ }),

/***/ "./src/shaders/includes/textures.wgsl":
/*!********************************************!*\
  !*** ./src/shaders/includes/textures.wgsl ***!
  \********************************************/
/***/ ((module) => {

module.exports = "// Textures\n@group(GROUP_INDEX) @binding(INDEX)\n  var index_texture: texture_storage_2d_array<r32uint, read_write>;\n\n@group(GROUP_INDEX) @binding(STERIC_POTENTIAL)  \n  var steric_potential: texture_storage_2d_array<r32float, read_write>;\n\n@group(GROUP_INDEX) @binding(PARAMETER_FIELDS)  \n  var parameter_fields: texture_storage_2d_array<r32float, read_write>;\n\nconst DX = vec2i(1, 0);\nconst DY = vec2i(0, 1);\n\nconst EPS = 1e-37;\n\nfn as_r32float(r: f32) -> vec4<f32> {\n    return vec4<f32>(f32(r), 0.0, 0.0, 1.0);\n}\n\nfn as_r32uint(r: u32) -> vec4<u32> {\n    return vec4<u32>(u32(r), 0, 0, 1);\n}\n\nfn normalize_safely(x: vec2<f32>) -> vec2<f32> {\n  return x / max(length(x), EPS);\n}\n\nfn load_texture(texture: texture_storage_2d_array<r32float, read_write>, F: i32, p: vec2<i32>) -> f32 {\n  let q = p + canvas.size;\n  return textureLoad(texture, q  % canvas.size, F).r;\n}\n\nfn store_texture(texture: texture_storage_2d_array<r32float, read_write>, F: u32, p: vec2<i32>, value: f32) {\n  let q = p + canvas.size;\n  textureStore(texture, q  % canvas.size, F, as_r32float(value));\n}\n\nfn load_texture_index(F: i32, p: vec2<i32>) -> u32 {\n  let q = p + canvas.size;\n  return textureLoad(index_texture, q  % canvas.size, F).r;\n}\n\nfn store_texture_index(F: i32, p: vec2<i32>, value: u32) {\n  let q = p + canvas.size;\n  textureStore(index_texture, q  % canvas.size, F, as_r32uint(value));\n}\n\nfn as_vec2i(p: vec2<f32>) -> vec2<i32> {\n  return vec2<i32>(p + (0.5 - fract(p)));\n}\n\nfn load_steric_potential(p: vec2<i32>) -> array<f32, STERIC_POTENTIAL_DIM> {\n  var U: array<f32, STERIC_POTENTIAL_DIM>;\n  for (var i = 0; i < STERIC_POTENTIAL_DIM; i++) {\n    U[i] = load_texture(steric_potential, i, p);\n  }\n  return U;\n}\n\nfn steric_force(x: vec2<f32>, dx: vec2<f32>, coefficients: array<f32, STERIC_POTENTIAL_DIM>) -> f32 {\n  var force: f32 = 0.0;\n  for (var i = 0; i < STERIC_POTENTIAL_DIM; i++) {\n    force += coefficients[i] * (load_texture(steric_potential, i, as_vec2i(x + dx)) - load_texture(steric_potential, i, as_vec2i(x - dx))) / length(2*dx);\n  }\n  return force;\n}\n\nfn store_steric_potential(p: vec2<i32>, U: array<f32, STERIC_POTENTIAL_DIM>) {\n  for (var i = 0u; i < STERIC_POTENTIAL_DIM; i++) {\n    store_texture(steric_potential, i, p, U[i]);\n  }\n}\n\n";

/***/ }),

/***/ "./src/shaders/nuclear-detail.wgsl":
/*!*****************************************!*\
  !*** ./src/shaders/nuclear-detail.wgsl ***!
  \*****************************************/
/***/ ((module) => {

module.exports = "// Display-only distance to the current nuclear polygon, in output pixels.\nstruct Node { id:u32,kind:u32,p:vec2f,dir:vec2f,next:u32,prev:u32,arc:f32,age:f32 }\nstruct View { center:vec2f,zoom:f32,mode:u32,focus:f32,contrast:f32,chroma:f32,grain:f32,scale:vec2f }\n@group(0) @binding(0) var<storage,read> nodes:array<Node>;\n@group(0) @binding(1) var<uniform> view:View;\n@group(0) @binding(2) var<uniform> outputSize:vec4f;\nstruct V { @builtin(position) pos:vec4f,@location(0) @interpolate(flat) range:vec2u }\nfn pixel(i:u32)->vec2f{return (nodes[i].p-view.center)*view.scale+0.5*outputSize.xy;}\n@vertex fn vertex(@builtin(vertex_index)v:u32,@builtin(instance_index)first:u32)->V{\n  let count=v/6u;var lo=pixel(first);var hi=lo;\n  for(var j=1u;j<count;j++){let p=pixel(first+j);lo=min(lo,p);hi=max(hi,p);}\n  let uv=array<vec2f,6>(vec2f(0,0),vec2f(1,0),vec2f(0,1),vec2f(0,1),vec2f(1,0),vec2f(1,1));\n  let p=mix(lo-4.0,hi+4.0,uv[v%6u]);\n  return V(vec4f(p/outputSize.xy*vec2f(2,-2)+vec2f(-1,1),0,1),vec2u(first,count));\n}\n@fragment fn fragment(v:V)->@location(0) vec4f{\n  let p=v.pos.xy;var inside=false;var nearest=1e10;\n  for(var j=0u;j<v.range.y;j++){\n    let i=v.range.x+j;let a=pixel(i);let b=pixel(nodes[i].next);let e=b-a;\n    let t=clamp(dot(p-a,e)/max(dot(e,e),1e-8),0.0,1.0);\n    nearest=min(nearest,dot(p-a-t*e,p-a-t*e));\n    if((a.y>p.y)!=(b.y>p.y)){if(p.x<a.x+(p.y-a.y)*e.x/e.y){inside=!inside;}}\n  }\n  let d=select(sqrt(nearest),-sqrt(nearest),inside);\n  let fill=1.0-smoothstep(-0.65,0.65,d);\n  let rim=exp(-0.8*d*d);\n  let glow=0.065*exp(-0.36*max(0.0,d)*max(0.0,d));\n  // Smooth display-depth cue from distance inside the polygon; not chromatin.\n  let depth=1.0-exp(-max(-d,0.0)/(3.3*max(view.scale.x,0.01)));\n  let interior=mix(vec3f(0.13,0.085,0.40),vec3f(0.19,0.17,0.66),depth);\n  return vec4f(interior*fill+vec3f(0.085,0.065,0.17)*rim+\n    vec3f(0.30,0.22,0.78)*glow,0);\n}\n";

/***/ }),

/***/ "./src/shaders/render.wgsl":
/*!*********************************!*\
  !*** ./src/shaders/render.wgsl ***!
  \*********************************/
/***/ ((module) => {

module.exports = "#import includes::bindings\n#import includes::textures\n\nstruct VertexOutput {\n    @builtin(position) Position : vec4f,\n    @location(0) fragUV : vec2f,\n}\n\n@group(GROUP_INDEX) @binding(CONTROLS)\n  var<uniform> controls: Controls;\n\n@vertex\nfn vert(@builtin(vertex_index) VertexIndex : u32) -> VertexOutput {\n    const pos = array(\n        vec2( 1.0,  1.0),\n        vec2( 1.0, -1.0),\n        vec2(-1.0, -1.0),\n        vec2( 1.0,  1.0),\n        vec2(-1.0, -1.0),\n        vec2(-1.0,  1.0),\n    );\n\n    const uv = array(\n        vec2(1.0, 0.0),\n        vec2(1.0, 1.0),\n        vec2(0.0, 1.0),\n        vec2(1.0, 0.0),\n        vec2(0.0, 1.0),\n        vec2(0.0, 0.0),\n    );\n\n    var output : VertexOutput;\n    output.Position = vec4(pos[VertexIndex], 0.0, 1.0);\n    output.fragUV = uv[VertexIndex];\n    return output;\n}\n\nstruct Canvas {\n    size: vec2<i32>,\n    pass_id: u32,\n    key: vec2<u32>,\n}\n\nstruct Interactions {\n    position: vec2<f32>,\n    size: f32,\n};\n\n// Uniforms\n@group(GROUP_INDEX) @binding(CANVAS) \n  var<uniform> canvas: Canvas;\n\n@group(GROUP_INDEX) @binding(INTERACTIONS)\n  var<uniform> interactions: Interactions;\n\n@group(GROUP_INDEX) @binding(BINDING_INTERMEDIATE_TEXTURE)\n  var intermediateTexture: texture_storage_2d<rgba8unorm, write>; //rgba8unorm\n\n// Bindings for the final screen render\n@group(1) @binding(0) var screenSampler: sampler;\n@group(1) @binding(1) var screenTexture: texture_2d<f32>;\n\n// A display-only transmitted-light approximation, not a light-field acquisition\n// or a calibrated optical model. No simulation buffers or fields are modified.\nstruct View {\n  center: vec2<f32>, zoom: f32, mode: u32,\n  focus: f32, contrast: f32, chroma: f32, grain: f32,\n  screenScale: vec2f,\n  // Colony view: channel g of the specimen carries a second stain for prey instead of network density,\n  // and `scent` is how strongly the two scents of the dish are shown as a dye in the medium (0 = hidden).\n  preyStain: f32, scent: f32,\n  // Colony view: side of the square dish whose wall is drawn, 0 for none; and how strongly the body of\n  // every cell takes a faint counterstain, so that a cell without a network is not an empty outline.\n  dish: f32, cytoplasm: f32, optical: u32, channel: u32,\n  filaments:u32,\n}\nstruct SpecimenGeometry { center: vec2<f32>, areaScale: vec2<f32>, bounds: vec4<u32> }\n@group(0) @binding(11) var specimenTexture: texture_2d<f32>;\n@group(0) @binding(12) var specimenSampler: sampler;\n@group(0) @binding(13) var<storage, read> specimenGeometry: SpecimenGeometry;\n@group(0) @binding(16) var specimenOutput: texture_storage_2d<rgba16float, write>;\n@group(0) @binding(17) var<uniform> view: View;\n// Colony view: the scent of prey (r) and of hunters (g) on the coarse grid of the dish, 0..1.\n@group(0) @binding(18) var scentTexture: texture_2d<f32>;\n\nfn hash2(p: vec2<f32>) -> f32 {\n  var q = fract(vec3<f32>(p.x, p.y, p.x) * 0.1031);\n  q += dot(q, q.yzx + 33.33);\n  return fract((q.x + q.y) * q.z);\n}\nfn soft_noise(p: vec2<f32>) -> f32 {\n  let i = floor(p); let f = fract(p); let w = f*f*(3.0-2.0*f);\n  return mix(mix(hash2(i),hash2(i+vec2f(1,0)),w.x),mix(hash2(i+vec2f(0,1)),hash2(i+vec2f(1,1)),w.x),w.y);\n}\nfn optical_granules(p: vec2f) -> f32 {\n  let warped = p + 1.5*vec2f(soft_noise(p*0.2),soft_noise(p*0.2+7.1));\n  let grid = floor(warped);\n  var pigment = 0.0;\n  for(var y=-1;y<=1;y++) {\n    for(var x=-1;x<=1;x++) {\n      let cell = grid+vec2f(f32(x),f32(y));\n      let seed = hash2(cell);\n      let offset = vec2f(hash2(cell+17.3),hash2(cell-9.7));\n      let angle = seed*6.2831853;\n      let axis = vec2f(cos(angle),sin(angle));\n      let delta = warped-cell-offset;\n      let q = vec2f(dot(delta,axis),dot(delta,vec2f(-axis.y,axis.x)))*(vec2f(1.0,1.0+0.7*seed));\n      let r = length(q);\n      let size = 0.12+0.29*seed;\n      let core = 1.0-smoothstep(size-0.07,size+0.02,r);\n      let rim = exp(-pow((r-size)/0.045,2.0));\n      pigment = max(pigment,(0.5+0.5*seed)*core+0.3*rim);\n    }\n  }\n  return pigment;\n}\n\n@compute @workgroup_size(16,16)\nfn build_specimen(@builtin(global_invocation_id) id: vec3u) {\n  let p = vec2i(id.xy);\n  if (any(p >= canvas.size)) { return; }\n  let compartment = select(0.0,load_texture(parameter_fields, G_ACTIN_COMPARTMENT, p),controls.gActinField != 0u);\n  // The compartment mask marks nucleus pixels with 2 plus their stain. The nucleus\n  // counts as cell body, and its stain is carried as a negative network channel.\n  let nucleus = compartment > 1.5;\n  let body = min(compartment, 1.0);\n  let polymer = select(clamp(load_texture(steric_potential, STIGMERGYPOLYMER, p), 0.0, 1.0), 2.0 - compartment, nucleus);\n  let membrane = clamp(load_texture(steric_potential, STIGMERGYMEMBRANE, p), 0.0, 1.0);\n  // Stain follows the simulated network density, so the dense front and the\n  // cleared rear stay visible. The fine grain is an illustrative texture, not\n  // additional simulated organelles.\n  let local = vec2f(p) - specimenGeometry.center;\n  var pigment = 0.0;\n  if (!nucleus && polymer > 0.001) { pigment = polymer * (0.3 + 0.75*optical_granules(local/2.6)); }\n  let mark=load_texture(parameter_fields,DEBUG,p);\n  textureStore(specimenOutput,p,vec4f(body,polymer,select(membrane,mark,mark<0.0),pigment));\n}\n\n// Observation atlas: occupied compartment, actual F-actin density, membrane density,\n// and regulated cortical motor activation. No stochastic granules, badges or tip glyphs.\n@compute @workgroup_size(16,16)\nfn build_observation(@builtin(global_invocation_id) id:vec3u){\n  let p=vec2i(id.xy);if(any(p>=canvas.size)){return;}\n  let compartment=load_texture(parameter_fields,G_ACTIN_COMPARTMENT,p);\n  // Negative occupied-body channel retains the actual nuclear mask, not a\n  // fabricated chromatin texture. Structural optics use its absolute value.\n  let body=select(clamp(compartment,0.0,1.0),-1.0,compartment>1.5);\n  let actin=select(clamp(load_texture(steric_potential,STIGMERGYPOLYMER,p),0.0,1.0),0.0,compartment>1.5);\n  let membrane=clamp(load_texture(steric_potential,STIGMERGYMEMBRANE,p),0.0,1.0);\n  let activity=load_texture(parameter_fields,DEBUG,p);\n  let motor=select(0.0,-activity,activity<0.0 && activity>= -1.0);\n  textureStore(specimenOutput,p,vec4f(body,actin,membrane,motor));\n}\n\nfn specimen(p: vec2f) -> vec4f {\n  // Optical sampling is not periodic: do not repeat the cell at image borders.\n  if (any(p < vec2f(0)) || any(p >= vec2f(canvas.size))) { return vec4f(0); }\n  return textureSampleLevel(specimenTexture,specimenSampler,(p+0.5)/vec2f(canvas.size),0.0);\n}\nfn soft_specimen(p: vec2f, radius: f32) -> vec4f {\n  var value = specimen(p)*0.25;\n  value += (specimen(p+vec2f(radius,0))+specimen(p-vec2f(radius,0))+\n    specimen(p+vec2f(0,radius))+specimen(p-vec2f(0,radius)))*0.125;\n  let r=radius*0.7071;\n  value += (specimen(p+vec2f(r,r))+specimen(p-vec2f(r,r))+\n    specimen(p+vec2f(r,-r))+specimen(p+vec2f(-r,r)))*0.0625;\n  return value;\n}\nfn path_proxy(image:vec4f)->f32 {\n  // Chosen 2-D structural weights, NOT refractive indices, thickness or calibrated phase.\n  return 0.18*abs(image.r)+0.60*image.g+0.40*image.b;\n}\nfn chemical_sample(uv:vec2f)->vec2f {\n  let size=vec2i(textureDimensions(scentTexture));\n  let q=select(uv*vec2f(size)-0.5,uv*vec2f(size-vec2i(2))+1.0,size.x==98);\n  let lo=vec2i(floor(q));let f=fract(q);\n  let hi=size-vec2i(1);\n  return mix(mix(textureLoad(scentTexture,clamp(lo,vec2i(0),hi),0).rg,\n    textureLoad(scentTexture,clamp(lo+vec2i(1,0),vec2i(0),hi),0).rg,f.x),\n    mix(textureLoad(scentTexture,clamp(lo+vec2i(0,1),vec2i(0),hi),0).rg,\n    textureLoad(scentTexture,clamp(lo+vec2i(1,1),vec2i(0),hi),0).rg,f.x),f.y);\n}\nfn observation_image(p:vec2f)->vec4f {\n  let image=soft_specimen(p,0.35+abs(view.focus));\n  if(view.optical==1u){\n    var signal=0.0;\n    if(view.channel==0u){\n      let actin=select(image.g,0.095*image.g,view.filaments!=0u);\n      let nucleus=max(0.0,-image.r);\n      // Two optical scales sampled from the same evolving specimen. The broad\n      // lobe softens edges; differences recover the observed rim without adding\n      // chromatin, organelles, or target-specific labels.\n      let broad=soft_specimen(p,3.0+abs(view.focus));\n      let nuclearCore=max(0.0,-broad.r);\n      let nuclearEdge=max(0.0,nucleus-nuclearCore);\n      // Composite cortex is drawn from actual membrane links after this pass,\n      // rather than from the blurred steric potential.\n      let emission=vec3f(0.04,0.65,0.12)*actin+\n        vec3f(0.86,0.042,0.065)*image.a+vec3f(0.12,0.006,0.014)*broad.a+\n        select(vec3f(0.048,0.061,0.46)*nucleus+vec3f(0.07,0.035,0.19)*nuclearCore+\n          vec3f(0.24,0.14,0.37)*nuclearEdge,vec3f(0),view.filaments!=0u)+\n        vec3f(0.026,0.0008,0.001)*broad.b+vec3f(0.011,0.021,0.016)*max(0.0,image.r);\n      return vec4f(vec3f(1.0)-exp(-view.contrast*emission),1.0);\n    }\n    if(view.channel==1u){signal=image.b;}\n    if(view.channel==2u){signal=select(image.g,0.025*image.g,view.filaments!=0u);}\n    if(view.channel==6u){\n      return vec4f(vec3f(1)-exp(-view.contrast*vec3f(0.012,0.040,0.22)*max(0.0,-image.r)),1);\n    }\n    if(view.channel==3u){signal=3.0*image.a;}\n    if(view.channel==4u || view.channel==5u){\n      if(all(p>=vec2f(0)) && all(p<vec2f(canvas.size))){\n        let levels=chemical_sample(p/vec2f(canvas.size));\n        let level=select(levels.r,levels.g,view.channel==5u);\n        signal=2.0*max(0.0,level);\n      }\n    }\n    return vec4f(vec3f(1.0-exp(-view.contrast*signal)),1.0);\n  }\n  if(view.optical==2u){\n    let shear=vec2f(cos(view.chroma),sin(view.chroma))*0.8;\n    let gradient=path_proxy(specimen(p+shear))-path_proxy(specimen(p-shear));\n    return vec4f(vec3f(0.5+0.48*tanh(view.contrast*2.5*gradient)),1.0);\n  }\n  if(view.optical==3u){\n    return vec4f(vec3f(exp(-view.contrast*path_proxy(image))),1.0);\n  }\n  let dx=path_proxy(specimen(p+vec2f(0.7,0)))-path_proxy(specimen(p-vec2f(0.7,0)));\n  let dy=path_proxy(specimen(p+vec2f(0,0.7)))-path_proxy(specimen(p-vec2f(0,0.7)));\n  let scatter=length(vec2f(dx,dy))+0.20*image.b;\n  return vec4f(vec3f(1.0-exp(-view.contrast*3.0*scatter)),1.0);\n}\nfn microscope(screen: vec2f, output: vec2f) -> vec4f {\n  let p = view.center + (screen - output*0.5) / view.screenScale;\n  if(view.optical!=0u){return observation_image(p);}\n  let radius = 0.35 + abs(view.focus)*2.4;\n  let image = soft_specimen(p,radius);\n  // The wide phase halo needs only four neighbours; reserve the nine-tap filter for detail.\n  let wideRadius = radius+2.5;\n  let wide = (specimen(p) + specimen(p+vec2f(wideRadius,0)) + specimen(p-vec2f(wideRadius,0))\n    + specimen(p+vec2f(0,wideRadius)) + specimen(p-vec2f(0,wideRadius)))*0.2;\n  let pigment = max(0.0,image.a)*view.contrast;\n  let uv = (screen-output*0.5)/max(output.x,output.y);\n  // Diagnostic false-colour stains map actual network, prey and nucleus channels.\n  // Keep the older single-cell diagnostic presentation unchanged.\n  let colony = view.preyStain > 0.0;\n  let light = select(vec3f(0.835,0.875,0.862),vec3f(0.92,0.96,0.97),colony) - 0.055*dot(uv,uv);\n  let quarry = max(0.0,image.g)*view.preyStain*view.contrast;\n  // Colony nuclei carry their stain as negative g (see build_specimen and colony-composite).\n  let chromatin = max(0.0,-image.g)*view.contrast;\n  // The scents as a faint dye in the medium, hidden inside cells and fading at the wall of the dish.\n  // Display only: the picture comes from the same field that the cells read.\n  var dye = vec2f(0.0);\n  if (view.scent > 0.0 && all(p >= vec2f(0)) && all(p < vec2f(canvas.size))) {\n    let wall = min(min(p.x,p.y),min(f32(canvas.size.x)-p.x,f32(canvas.size.y)-p.y));\n    // The picture holds the logarithm of the level over three decades. Shown is the level to the\n    // power 0.65, which keeps the far, faint part of a scent visible; it is zero at the faintest\n    // level a cell can read.\n    let level = chemical_sample(p/vec2f(canvas.size));\n    dye = max(vec2f(0.0),pow(vec2f(1000.0),(level-1.0)*0.65)-0.0112)*view.scent*smoothstep(0.0,10.0,wall)*(1.0-clamp(image.r,0.0,1.0));\n  }\n  let networkTint = select(vec3f(0.68,0.47,1.32),vec3f(1.65,0.25,0.55),colony);\n  let preyTint = select(vec3f(0.30,1.25,0.42),vec3f(0.10,0.85,1.85),colony);\n  let nucleusTint = select(vec3f(0.72,0.92,0.24),vec3f(0.65,1.45,0.08),colony);\n  let extinction = networkTint*pigment + preyTint*quarry + nucleusTint*chromatin + vec3f(0.025,0.032,0.035)*image.r\n    + networkTint*view.cytoplasm*clamp(image.r,0.0,1.0)\n    + vec3f(0.09,0.42,0.15)*dye.r + vec3f(0.40,0.20,0.03)*dye.g;\n  var color = light*exp(-extinction);\n  // The wall of the dish: a soft line, and a slightly darker field beyond it. Display only.\n  if (view.dish > 0.0) {\n    let wall = min(min(p.x,p.y),min(view.dish-p.x,view.dish-p.y));\n    color *= 1.0 - 0.06*smoothstep(0.0,3.0,-wall);\n    color -= vec3f(0.05,0.045,0.05)*exp(-wall*wall/3.0);\n  }\n  // Low-amplitude phase halo and a soft membrane rim; never a neon outline.\n  let phase = wide.r-image.r;\n  color += vec3f(0.12,0.105,0.075)*phase*(1.0+0.4*view.focus);\n  color -= select(vec3f(0.09,0.08,0.16),vec3f(0.15,0.08,0.035),colony)*max(0.0,image.b)*view.contrast;\n  // GPU-state annotations: coral cortical motor activity and gold sensor endpoints.\n  if(colony && image.b<0.0){\n    let tip=smoothstep(1.5,3.5,-image.b);\n    color=mix(color,mix(vec3f(0.93,0.22,0.32),vec3f(1.0,0.75,0.04),tip),clamp(-image.b,0.0,0.95));\n  }\n  color -= vec3f(0.025)*max(0.0,image.g)*(1.0-view.preyStain);\n  let shift = vec2f(0.8,0.35)*(1.0+abs(view.focus));\n  let dispersion = specimen(p+shift)-specimen(p-shift);\n  color += view.chroma*vec3f(0.055,-0.022,0.045)*(dispersion.r+0.45*dispersion.a);\n  // Fixed sensor grain: no flicker and no simulation RNG consumption.\n  let grain = hash2(screen)-0.5;\n  let haze = soft_noise(screen/2.3)-0.5;\n  color += view.grain*(0.018*grain+0.014*haze);\n  return vec4f(clamp(color,vec3f(0),vec3f(1)),1);\n}\n\n// #e0600cff\nconst orange = vec4(0.878, 0.373, 0.000, 1.0);\n\n// #064164ff\n// const blue = vec4(0.024, 0.255, 0.396, 1.0);\nconst blue = vec4(0.0, 0.0, 0.0, 1.0);\n\nfn random_uniform(seed: u32) -> f32 {\n    return fract(sin(f32(seed) * 43758.5453123) * 12345.6789);\n}\n\n@compute @workgroup_size(16, 16)\nfn render(@builtin(global_invocation_id) id: vec3u) {\n    let x = vec2<i32>(id.xy);\n    // The display may be finer than the simulation grid; the model is unchanged.\n    let output = vec2<i32>(textureDimensions(intermediateTexture));\n    if (any(x >= output)) { return; }\n    if (view.mode != 0u) {\n      textureStore(intermediateTexture,x,microscope(vec2f(x),vec2f(output)));\n      return;\n    }\n    var color = blue / 4;  // background\n    // Schematic compartment tint, not a quantitative G-actin density scale.\n    if (controls.gActinField != 0u && load_texture(parameter_fields, G_ACTIN_COMPARTMENT, x) > 0.5) {\n        color = vec4(0.025, 0.065, 0.09, 1.0);\n    }\n\n    // steric potential\n    var max_potential = 0.0;\n    let potential = load_steric_potential(x);\n\n    for (var i = 0; i < STERIC_POTENTIAL_DIM; i++) {\n        max_potential = max(max_potential, potential[i]);\n    }\n    color -= 0.05 * max_potential; // add shadow\n\n    // agent locations\n    let idx = load_texture_index(SEGMENT_INDEX, x);\n    if (idx > 0){\n        if (potential[STIGMERGYPOLYMER] > 0.1) {\n            let randomSample = 0.4 + random_uniform(idx) * 0.6;\n            color += get_actin_color(vec2<f32>(x));\n        }\n        else if (potential[STIGMERGYMONOMER] > 0.1) {\n            let randomSample = 0.4 + random_uniform(idx) * 0.6;\n             color += controls.monomerOpacity * randomSample * orange;\n        }\n    }\n    \n    // food signal\n    let foodsignal = load_texture(parameter_fields, CONNECTION_PROBABILITY, x);\n\n    let foodNearby = foodsignal > controls.foodNearbyThreshold;\n    var foodnearbyColor = vec4(0.0, 0.0, 0.0, 1.0);\n    if (foodNearby){\n      var decayedFoodSignal = foodsignal;\n      decayedFoodSignal = select(1.0, foodsignal / 0.01, foodsignal < 0.01);\n      foodnearbyColor = vec4(0.4, 0.4, 0.4, 1.0) * decayedFoodSignal;\n    }\n    \n    var debug = load_texture(parameter_fields, DEBUG, x);\n    if (debug > 0.0){\n      color = vec4(1.0, 1.0, 1.0, 1.0);\n    }\n    if (debug == 4.0){\n      color = vec4(0.0, 0.0, 1.0, 1.0);\n    }\n    if (debug == 5.0){\n      color = vec4(0.0, 1.0, 0.0, 1.0);\n    }\n    if (debug == 6.0) { color = vec4(1.0, 0.25, 0.85, 1.0); }\n    if (debug == 7.0) { color = vec4(0.2, 0.85, 1.0, 1.0); }\n    if (debug == 8.0) { color = vec4(1.0, 0.7, 0.2, 1.0); }\n    if (debug >= 20 && debug < 30000){\n      color = index_to_rainbow(u32(debug));\n    }\n\n    textureStore(intermediateTexture, x, color);\n}\n\nfn index_to_rainbow(idx: u32) -> vec4f {\n    if idx == 0 {\n        return vec4(0.0, 0.0, 0.0, 1.0);\n    }\n    let r = 0.5 + 0.5 * sin(f32(idx) * 0.1 + 0.0);\n    let g = 0.5 + 0.5 * sin(f32(idx) * 0.1 + 2.094);\n    let b = 0.5 + 0.5 * sin(f32(idx) * 0.1 + 4.188);\n    return vec4(r, g, b, 1.0);\n}\nfn index_to_parity(idx: u32) -> vec4f {\n    if idx == 0 {\n        return vec4(0.0, 0.0, 0.0, 1.0);\n    }\n    if (idx % 2 == 0) {\n        return vec4(1.0, 0.0, 0.0, 1.0);\n    } else {\n        return vec4(0.0, 1.0, 0.0, 1.0);\n    }\n}\n\n// Add this to your rendering shader\nfn get_actin_color(position: vec2<f32>) -> vec4<f32> {\n  if(controls.colourAge!=0u) {\n    let age=load_texture(parameter_fields,ACTIN_AGE,as_vec2i(position));\n    let mature=clamp(age/max(1.0,2.0*controls.turnoverAge),0.0,1.0);\n    return vec4(mix(vec3(1.0,1.0,0.0),vec3(1.0,0.1,0.1),mature),1.0);\n  }\n  let recency = load_texture(parameter_fields, RECENCY, as_vec2i(position));\n  \n  // Red color (newest)\n  let red = vec3<f32>(1.0, 0.0, 0.0);\n  // Yellow color (oldest)\n  let yellow = vec3<f32>(1.0, 1.0, 0.0);\n  \n  // Interpolate between yellow and red based on recency\n  let color = mix(red, yellow, recency);\n  \n  return vec4<f32>(color, 1.0);\n}\n\n@fragment\nfn frag(@location(0) fragUV: vec2f) -> @location(0) vec4f {\n  return textureSample(screenTexture, screenSampler, fragUV);\n}\n";

/***/ }),

/***/ "./src/shaders/simulate.wgsl":
/*!***********************************!*\
  !*** ./src/shaders/simulate.wgsl ***!
  \***********************************/
/***/ ((module) => {

module.exports = "#import includes::bindings\n#import includes::textures\n#import includes::random\n#import includes::buffers\n#import includes::actomyosin\n#import includes::enclosure\n\nstruct Canvas {\n  size: vec2<i32>,\n  pass_id: u32,\n  key: vec2<u32>,\n}\n\nstruct NeighborStruct {\n  idx: u32,\n  distance: f32,\n}\n\n\n// Uniforms\n@group(GROUP_INDEX) @binding(CANVAS) \n  var<uniform> canvas: Canvas;\n\n@group(GROUP_INDEX) @binding(CONTROLS)\n  var<uniform> controls: Controls;\n\n\n@group(GROUP_INDEX) @binding(ACTIN)\n  var<storage, read_write> actines : array<Segment>;\n\n@group(GROUP_INDEX) @binding(MEMBRANE)  \n  var<storage, read_write> membrane : array<Segment>;\n\n@group(GROUP_INDEX) @binding(CONNECTION_LOCKS)\n  var<storage, read_write> connectionLocks: array<atomic<i32>>;\n\n// event counters read back by src/telemetry.ts (same order as TELEMETRY_COUNTERS there)\n@group(GROUP_INDEX) @binding(TELEMETRY)\n  var<storage, read_write> telemetry: array<atomic<u32>>;\nconst TELEMETRY_CANDIDATES = 0;\nconst TELEMETRY_NEIGHBOR_FOUND = 1;\nconst TELEMETRY_PASSED_PROB = 2;\nconst TELEMETRY_BOUND = 3;\nconst TELEMETRY_UNBOUND = 4;\nconst TELEMETRY_ELONGATED = 5;\nconst TELEMETRY_HEADS_IN_FIELD = 6;\nconst TELEMETRY_HEAD_FOUND = 7;\nconst TELEMETRY_BRANCHED = 8;\nconst TELEMETRY_DEBRANCHED = 9;\nconst TELEMETRY_POINT_CONTACTS = 10;\nconst TELEMETRY_BOND_CONTACTS = 11;\nconst TELEMETRY_REAR_LOSS = 12;\nconst TELEMETRY_FRONT_LOSS = 13;\nconst TELEMETRY_REAR_HEAD_LOSS = 14;\nconst TELEMETRY_TETHER_RELEASED = 15;\n\n\n\n\nconst PI = 3.14159265358979323846;\nconst WGSZ = 256;\n\n// new actins are placed this many rest lengths ahead of the filament head\nconst ACTIN_DROP_DISTANCE = 1.5;\n// Arp2/3 branches leave their mother filament at ~70 degrees, toward its plus end\nconst BRANCH_ANGLE = 70.0 * PI / 180.0;\n// how fast a branch root is pulled back to that angle, per step\nconst BRANCH_STIFFNESS = 0.5;\n// a branch whose mother actin got further than this (pixels) has lost it: the mother depolymerized and was rebound elsewhere.\n// Steric jitter alone moves them a couple of pixels apart\nconst BRANCH_MAX_DISTANCE = 6.0;\n\nconst MOVE_EAST = 1;\n\n// distance between two normalized arc lengths on a closed loop\nfn arc_distance(a: f32, b: f32) -> f32 {\n  let d = abs(a - b);\n  return min(d, 1.0 - d);\n}\n\nfn cross2(a: vec2<f32>, b: vec2<f32>) -> f32 {\n  return a.x * b.y - a.y * b.x;\n}\n\nfn perpendicular(v: vec2<f32>) -> vec2<f32> {\n  return vec2<f32>(-v.y, v.x);\n}\n\nfn angle(a: vec2<f32>, b: vec2<f32>) -> f32 {\n  return atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y);\n}\n\nfn rotate(v: vec2<f32>, theta: f32) -> vec2<f32> {\n  let c = cos(theta);\n  let s = sin(theta);\n  return vec2<f32>(c * v.x - s * v.y, s * v.x + c * v.y);\n}\n\n\nfn orientation_update(idx: u32, segments: ptr<storage, array<Segment>, read_write>, stiffness: f32) {\n  storageBarrier();\n\n  let segment = segments[idx];  \n  \n  // straightening a branch root would fold the branch onto its mother; update_actin_polymer_position keeps its angle instead\n  if (is_disconnected(segment) || idx >= arrayLength(segments) || is_branch_root(idx, segments)) {\n    return;\n  }\n  var tail = segments[segment.tail];\n  var head = segments[segment.head];\n\n  let perp = normalize_safely(perpendicular(segment.orientation));\n\n  // Measure the \"width\" of the membrane at two offset positions\n  let offset_distance = 0.5; // How far to offset the trapezium corners\n  let tail_offset_a = tail.position + perp * offset_distance;\n  let tail_offset_b = tail.position - perp * offset_distance;\n  let head_offset_a = head.position + perp * offset_distance;\n  let head_offset_b = head.position - perp * offset_distance;\n\n  // Compute trapezium edge lengths\n  let distance_a = length(head_offset_a - tail_offset_a);\n  let distance_b = length(head_offset_b - tail_offset_b);\n\n  // both edges prefer the same length, so any difference bends the chain back toward straight\n  let net_torque = distance_a - distance_b;\n\n  segments[idx].position += net_torque * perp * stiffness;\n  }\n\nfn steric_force_update(idx: u32, segments: ptr<storage, array<Segment>, read_write>, coefficients: array<f32, STERIC_POTENTIAL_DIM>) {\n  let segment = segments[idx];\n  \n  if (idx >= arrayLength(segments)) {\n    return;\n  }\n  let theta = random_uniform(idx) * 2.0 * PI;\n  // 1 + was too small. Got artifacts from self. \n  let dx = (2 + f32(controls.steric_sampling_range) * random_uniform(idx)) * vec2<f32>(cos(theta), sin(theta));\n  \n  let normal = perpendicular(segment.orientation);\n  let position = segment.position - normal * dot(normalize_safely(dx), normal) * steric_force(segment.position, dx, coefficients) * 0.5;\n  \n  segments[idx].position = position;\n}\n\n\nfn line_constraint_update(idx: u32, segments: ptr<storage, array<Segment>, read_write>) {\n  if(idx>=arrayLength(segments)){return;}\n  let rest_length = controls.equilibrium_line_distance;\n  let segment = segments[idx];\n  \n  if (is_disconnected(segment) || is_end(segment)) {\n    return;\n  }\n\n  let tail = segments[segment.tail];\n  let head = segments[segment.head];\n\n  var net_displacement = vec2<f32>(0.0);\n  \n  // Simple spring forces-like constraint to maintain equilibrium distance\n  // use select to avoid branching\n  let tail_vec = tail.position - segment.position;\n  let tail_error = length(tail_vec) - rest_length;\n  net_displacement += select(vec2<f32>(0.0), normalize_safely(tail_vec) * tail_error * 0.5, has_tail(segment));\n\n  // same for head  \n  let head_vec = head.position - segment.position;\n  let head_error = length(head_vec) - rest_length;\n  net_displacement += select(vec2<f32>(0.0), normalize_safely(head_vec) * head_error * 0.5, has_head(segment));\n\n  segments[idx].position = segment.position + net_displacement;\n}\nfn elastic_actin_length_update(idx:u32){\n  if(idx>=controls.actinCount){return;}\n  let segment=actin_solver_segment(idx);\n  if(is_disconnected(segment)||(is_end(segment)&&segment.subtype==FILOPODIAL_ACTIN)){return;}\n  let tail=actin_solver_segment(segment.tail);let head=actin_solver_segment(segment.head);\n  let a=tail.position-segment.position;let b=head.position-segment.position;\n  let rest=controls.equilibrium_line_distance;\n  let tailDirection=select(normalize_safely(a),-segment.orientation,length(a)<1e-6);\n  let headDirection=select(normalize_safely(b),segment.orientation,length(b)<1e-6);\n  let correction=select(vec2f(0),0.5*tailDirection*(length(a)-rest),has_tail(segment))+\n    select(vec2f(0),0.5*headDirection*(length(b)-rest),has_head(segment));\n  actines[idx].position=segment.position+correction;\n}\n\n// neighbours 1, 2, 4, ... nodes away on either side that the membrane rules compare with\nconst MEMBRANE_SCALES = 7u;\nconst PHAGOSOME_PULL = 0.03;\n\n// The membrane is a rope: it resists stretching, and folds freely when compressed.\n// Tension pulls a node toward the chord between its neighbours (along the curvature), as hard as the membrane\n// between them is stretched beyond its rest length. Measured at several scales, so the pull doesn't fade with\n// the node count: a taut membrane pulls the whole cell in, which is how the rear follows the front.\nfn membrane_constraint_update(idx: u32) {\n  // the nucleus keeps its shape through restore_nucleus instead\n  if (idx >= arrayLength(&membrane) || is_nucleus(idx)) {\n    return;\n  }\n  let segment = membrane[idx];\n  var tail = membrane[segment.tail];\n  var head = membrane[segment.head];\n  tail.position=membrane_solver_position(segment.tail);head.position=membrane_solver_position(segment.head);\n\n  var net_displacement = vec2<f32>(0.0);\n  var tail_idx = idx;\n  var head_idx = idx;\n  var tail_length = 0.0;\n  var head_length = 0.0;\n  var steps = 0u;\n  for (var scale = 0u; scale < MEMBRANE_SCALES; scale++) {\n    for (; steps < (1u << scale); steps++) {\n      let next_tail = membrane[tail_idx].tail;\n      let next_head = membrane[head_idx].head;\n      tail_length += length(membrane_solver_position(next_tail) - membrane_solver_position(tail_idx));\n      head_length += length(membrane_solver_position(next_head) - membrane_solver_position(head_idx));\n      tail_idx = next_tail;\n      head_idx = next_head;\n    }\n    let stretch = max(0.0, (tail_length + head_length) / (2.0 * f32(steps) * controls.membraneRestLength) - 1.0);\n    let chord_midpoint = 0.5 * (membrane_solver_position(tail_idx) + membrane_solver_position(head_idx));\n    // tension times the curvature of the circle through the node and its two neighbours at this scale, capped\n    // at half the way to the chord so short edges can't overshoot\n    let pull = controls.membraneStiffness * stretch * 2.0 / max(tail_length * head_length, 1e-6);\n    net_displacement += (chord_midpoint - segment.position) * min(0.5, pull);\n  }\n  net_displacement /= f32(MEMBRANE_SCALES);\n  // A phagosome is drawn in only gently, at most PHAGOSOME_PULL per step. It is cut from membrane\n  // that lay stretched round the prey, and one rest length serves the whole cell, so its full tension\n  // would crush what it holds. Drawn in gently, it closes on its contents as they shrink and rests\n  // against them where the contact force (0.12 per unit of overlap) balances the pull.\n  if (segment.subtype == PHAGOSOME) {\n    let pull = length(net_displacement);\n    if (pull > PHAGOSOME_PULL) { net_displacement *= PHAGOSOME_PULL / pull; }\n  }\n\n  // membrane smoothing: move toward the neighbours' midpoint. Fastest where the membrane is sharply curved,\n  // so idle protrusions and cusps retract and flatten while the round body barely shrinks.\n  let midpoint = 0.5 * (tail.position + head.position);\n  net_displacement += (midpoint - segment.position) * controls.membraneSmoothing;\n\n  membrane[idx].position = segment.position + net_displacement;\n  // membrane orientation is not 'constrained', just calculated. Actin carries its own director, see cosserat_update\n  membrane[idx].orientation = normalize_safely(head.position - tail.position);\n}\n\n// Slide membrane nodes along the membrane toward the more stretched side, comparing the membrane length to the\n// neighbours 1, 2, 4, ... nodes away on either side. This evens out node spacing without changing the shape, so\n// membrane flows toward stretched regions like a growing dendrite. The farther neighbours carry it across the\n// whole cell; with the direct neighbours alone it diffuses, and the rear stays crowded while the front is\n// stretched to its max length. A node slides at most half an edge per pass, so it stays on the membrane.\n\n@compute @workgroup_size(WGSZ)\nfn membrane_tangential_flow(@builtin(global_invocation_id) id : vec3u) {\n  if (id.x >= arrayLength(&membrane) || is_nucleus(id.x)) {\n    return;\n  }\n  if(bound_membrane_site(id.x)){return;}\n  let segment = membrane[id.x];\n  let tangent = normalize_safely(membrane_solver_position(segment.head) - membrane_solver_position(segment.tail));\n  var tail = id.x;\n  var head = id.x;\n  var tail_length = 0.0;\n  var head_length = 0.0;\n  var steps = 0u;\n  var shift = 0.0;\n  for (var scale = 0u; scale < MEMBRANE_SCALES; scale++) {\n    for (; steps < (1u << scale); steps++) {\n      let next_tail = membrane[tail].tail;\n      let next_head = membrane[head].head;\n      tail_length += length(membrane_solver_position(next_tail) - membrane_solver_position(tail));\n      head_length += length(membrane_solver_position(next_head) - membrane_solver_position(head));\n      tail = next_tail;\n      head = next_head;\n    }\n    // per node, so every scale weighs the same\n    shift += 0.5 * (head_length - tail_length) / f32(steps);\n  }\n  let edge = min(length(membrane_solver_position(segment.head) - segment.position), length(membrane_solver_position(segment.tail) - segment.position));\n  let travelEdge=length(select(membrane_solver_position(segment.tail),membrane_solver_position(segment.head),shift>=0.0)-segment.position);\n  let limit=select(0.5*edge,0.45*travelEdge,exploratory_model());\n  shift = clamp(shift / f32(MEMBRANE_SCALES) * controls.membraneFlow, -limit, limit);\n  if(exploratory_model()){\n    // Material redistribution follows an actual incident edge. A chord tangent\n    // cuts across a sharp cup corner and had created near-touching local\n    // hairpins that subsequently froze the global topology guard.\n    let destination=select(membrane_solver_position(segment.tail),membrane_solver_position(segment.head),shift>=0.0);\n    membrane[id.x].position=segment.position+normalize_safely(destination-segment.position)*abs(shift);\n  }else{membrane[id.x].position+=tangent*shift;}\n}\n\n// how fast an actin moves onto its neighbours' director lines, per step\nconst ACTIN_SHEAR_STIFFNESS = 0.5;\n// how fast a director turns toward its bond, per step. Kept weak: a director that just follows its bond\n// only describes the current shape, and the positions then have nothing to straighten toward\nconst ACTIN_DIRECTOR_SHEAR = 0.05;\n\n// 2D Cosserat rod for the actin filaments: every actin carries a director (its orientation) besides its position.\n// Bending acts on the angle between neighbouring directors and shear on the angle between a director and its bond,\n// so the stiffness doesn't depend on how far apart the actins are. Spacing is left to the steric forces.\nfn cosserat_update(idx: u32) {\n  if (idx >= arrayLength(&actines)) {\n    return;\n  }\n  let actin = actin_solver_segment(idx);\n  if (is_disconnected(actin)) {\n    return;\n  }\n  // a branch root meets its mother at BRANCH_ANGLE, which update_actin_polymer_position keeps\n  let along_tail = has_tail(actin) && !is_branch_root(idx, &actines);\n  let tail = actin_solver_segment(actin.tail);\n  let head = actin_solver_segment(actin.head);\n\n  // bond toward the head, or from the tail at the plus end\n  let bond = normalize_safely(select(actin.position - tail.position, head.position - actin.position, has_head(actin)));\n\n  // bending: turn the director toward its neighbours' directors\n  var neighbors = vec2<f32>(0.0);\n  neighbors += select(vec2<f32>(0.0), tail.orientation, along_tail);\n  neighbors += select(vec2<f32>(0.0), head.orientation, has_head(actin));\n  var director = normalize_safely(actin.orientation + controls.actinBendStiffness * neighbors);\n  // shear: turn the director toward its bond\n  director = normalize_safely(mix(director, bond, ACTIN_DIRECTOR_SHEAR));\n  actines[idx].orientation = director;\n\n  // shear on the positions: move onto the line the tail's director points along, and onto the line\n  // that puts the head along this director, at the same distances\n  var goal = vec2<f32>(0.0);\n  var count = 0.0;\n  if (along_tail) {\n    goal += tail.position + tail.orientation * length(actin.position - tail.position);\n    count += 1.0;\n  }\n  if (has_head(actin)) {\n    goal += head.position - director * length(head.position - actin.position);\n    count += 1.0;\n  }\n  if (count > 0.0) {\n    actines[idx].position = actin.position+(goal / count - actin.position) * ACTIN_SHEAR_STIFFNESS;\n  }\n}\n\n// dispatched actinCosseratIterations times per step: each pass carries bending one actin further along a filament\n@compute @workgroup_size(WGSZ)\nfn cosserat_updates(@builtin(global_invocation_id) id : vec3u) {\n  cosserat_update(id.x);\n}\n\n@compute @workgroup_size(WGSZ)\nfn line_constraint_updates(@builtin(global_invocation_id) id : vec3u) {  \n  membrane_constraint_update(id.x);\n  if(exploratory_model()){elastic_actin_length_update(id.x);}\n  else{line_constraint_update(id.x, &actines);}\n}\n@compute @workgroup_size(WGSZ)\nfn actin_length_updates(@builtin(global_invocation_id) id:vec3u){\n  if(exploratory_model()){elastic_actin_length_update(id.x);}\n  else{line_constraint_update(id.x,&actines);}\n}\n\n@compute @workgroup_size(WGSZ)\nfn orientation_updates(@builtin(global_invocation_id) id : vec3u) {\n  orientation_update(id.x, &membrane, controls.stiffness);\n  // do another update. gets a bit snappier\n  orientation_update(id.x, &membrane, controls.stiffness);\n}\n\n\n@compute @workgroup_size(WGSZ)\nfn steric_force_updates(@builtin(global_invocation_id) id : vec3u) {\n  // only polymers push the membrane. Monomers don't (G-actin barely does), and membrane self-repulsion\n  // makes the soft membrane buckle into persistent waves.\n  // The network does not push a phagosome: pushed, the bag is pressed flat between dense regions.\n  // Filaments are still kept out of it by the containment passes.\n  if (id.x < arrayLength(&membrane) && membrane[id.x].subtype == PHAGOSOME) { return; }\n  steric_force_update(id.x, &membrane, array<f32, STERIC_POTENTIAL_DIM>(0.0, 12.0, 0.0));\n}\n\n@compute @workgroup_size(WGSZ)\nfn update_actin_monomer_position(@builtin(global_invocation_id) id : vec3u) {\n  if (controls.gActinField != 0u) { return; }\n  let idx = id.x;\n  let actin = actines[idx];\n\n  if (has_connection(actin)) {\n    return;\n  }\n\n  let p = actines[idx].position;\n  let tangent = actines[idx].orientation;\n  let normal = vec2<f32>(-tangent.y, tangent.x);\n\n  // weak steric forcess\n  let range = f32(controls.actinCohesionRange);\n  var stericForce = vec2<f32>(0.0);\n  let membraneSignal = load_texture(steric_potential, STIGMERGYMEMBRANE, as_vec2i(p)) * 3.0;\n  // choose either this one or the next. both are nice\n  // these 2 solutions to prevent actin 'highways' near the membrane. Uncomment to see what I mean.\n  let actinRepulsionScale = 0.2 + 0.8 * exp(-membraneSignal * 1000.0);\n  // let actinRepulsionScale = select(1.0, 0.2, membraneSignal/3.0 > 0.0001);\n\n  for (var t = -2.0*range; t <= 2.0*range; t += 1.0*range) {  \n    for (var n = -2.0*range; n <= 2.0*range; n += 1.0*range) { \n      let sample_pos = p + t * tangent + n * normal;\n      let densityMO = load_texture(steric_potential, STIGMERGYMONOMER, as_vec2i(sample_pos)) * 0.4;\n      // how hard monomers are pushed off the membrane; sets the gap between the membrane and the actin\n      let densityME = load_texture(steric_potential, STIGMERGYMEMBRANE, as_vec2i(sample_pos)) * controls.monomerMembraneRepulsion;\n\n      var density = densityME + densityMO*0.4;\n      let direction = normalize_safely(p - sample_pos);\n\n      // steer towards highest lifetime density\n      let food_signal = load_texture(parameter_fields, CONNECTION_PROBABILITY, as_vec2i(sample_pos));\n      let moveCondition = food_signal > controls.foodNearbyThreshold;\n\n      stericForce += select(vec2<f32>(0.0), direction * densityMO * actinRepulsionScale, densityMO > 0.0);\n      stericForce += select(vec2<f32>(0.0), direction * densityME, densityME > 0.0);\n    }\n  }\n\n  // go into the direction of the orientation texture\n  // Apply forces - steric force for avoidance, orientation for directed movement\n  actines[id.x].position += controls.actinStericForce * stericForce*10;\n}\n\n// upper bound for stericSelfNeighbors, the filament neighbours on each side that don't repel an actin\nconst MAX_STERIC_SELF_NEIGHBORS = 12u;\n\n@compute @workgroup_size(WGSZ)\nfn update_actin_polymer_position(@builtin(global_invocation_id) id : vec3u) {\n  let idx = id.x;\n  let actin = actin_solver_segment(idx);\n\n  if (is_disconnected(actin)) {\n    return;\n  }\n\n  let p = actin.position;\n\n  // weak steric forcess\n  let range = f32(controls.actinCohesionRange) * 3.0;\n  var stericForce = vec2<f32>(0.0);\n\n  // the membrane pushes through its field. Sample in a circle pattern\n  let sampleCount = 8; \n  for (var i = 0.0; i < f32(sampleCount); i += 1.0) {\n    let angle = 2.0 * PI * (i / f32(sampleCount));\n    let sampleDir = vec2f(cos(angle), sin(angle));\n    // make a radius that is subject to randomness\n    let radius = 0.1 + random_uniform(idx) * 0.9; // random radius between 0 and 1\n    let sample_pos = p + radius * range * sampleDir;\n\n    let densityME = load_texture(steric_potential, STIGMERGYMEMBRANE, as_vec2i(sample_pos));\n\n    stericForce += select(\n      vec2<f32>(0.0), \n      normalize_safely(p - sample_pos) * densityME, \n      densityME > 0.0\n    );\n  }\n\n  // this actin and its nearest neighbours along its own filament, which don't repel it: the rest length spaces them\n  var own: array<u32, 2 * MAX_STERIC_SELF_NEIGHBORS + 1>;\n  own[0] = idx;\n  var ownCount = 1u;\n  let selfNeighbors = min(controls.stericSelfNeighbors, MAX_STERIC_SELF_NEIGHBORS);\n  var current = idx;\n  for (var k = 0u; k < selfNeighbors && has_tail(actines[current]); k++) {\n    current = actines[current].tail;\n    own[ownCount] = current;\n    ownCount++;\n  }\n  current = idx;\n  for (var k = 0u; k < selfNeighbors && has_head(actines[current]); k++) {\n    current = actines[current].head;\n    own[ownCount] = current;\n    ownCount++;\n  }\n\n  // other polymer actins repel from where they are now, found through the polymer index. The blurred polymer\n  // field also holds where an actin was the last few steps, and an actin pushed by that trail keeps going\n  let center = as_vec2i(p);\n  let reach = i32(ceil(range));\n  for (var dy = -reach; dy <= reach; dy++) {\n    for (var dx = -reach; dx <= reach; dx++) {\n      let q = center + vec2<i32>(dx, dy);\n      let signal = load_texture_index(POLYMER_INDEX, q);\n      if (signal == 0u) {\n        continue;\n      }\n      let j = signal - 1u;\n      let other = actin_solver_segment(j);\n      // the index is never cleared: only count an actin at the pixel it is in now, so it counts once\n      if (is_disconnected(other) || any(as_vec2i(other.position) != q)) {\n        continue;\n      }\n      var isOwn = false;\n      for (var k = 0u; k < ownCount; k++) {\n        isOwn = isOwn || own[k] == j;\n      }\n      let offset = p - other.position;\n      let dist = length(offset);\n      if (!isOwn && dist < range) {\n        stericForce += normalize_safely(offset) * (1.0 - dist / range) * controls.polymerRepulsion;\n      }\n    }\n  }\n\n  actines[id.x].position += 0.5 * stericForce;\n\n  // keep a branch at its angle on whichever side of the mother it is\n  if (is_branch_root(idx, &actines)) {\n    let mother = actin_solver_segment(actin.tail);\n    let side = select(-1.0, 1.0, cross2(mother.orientation, actines[idx].position - mother.position) >= 0.0);\n    let spacing=max(controls.equilibrium_line_distance,length(actin_solver_segment(mother.head).position-mother.position));\n    let branchPoint=mother.position+rotate(mother.orientation,side*BRANCH_ANGLE)*spacing;\n    actines[idx].position += (branchPoint - actines[idx].position) * BRANCH_STIFFNESS;\n  }\n}\n\n// both polymerization fields: the sprout / Move East one and the lamellipodium one\nfn polymerization_signal(p: vec2<f32>) -> f32 {\n  let front = max(load_texture(parameter_fields, CONNECTION_PROBABILITY, as_vec2i(p)), load_texture(parameter_fields, LAMELLIPODIUM, as_vec2i(p)));\n  // Optional second hypothesis: basal assembly near the entire membrane supplies\n  // a posterior actin substrate. Zero exactly recovers the front-only rule.\n  let cortex = controls.cortexPolymerization * load_texture(steric_potential, STIGMERGYMEMBRANE, as_vec2i(p));\n  return max(max(front, cortex),controls.contactSignal*phagocytic_activity(p));\n}\n\n// where a branch root sits: at BRANCH_ANGLE on the given side (+1 or -1) of its mother, as far from it as the\n// mother's own next actin (the actual spacing, which can stretch above the rest length)\nfn branch_position(mother: Segment, side: f32) -> vec2<f32> {\n  let spacing = max(controls.equilibrium_line_distance, length(actines[mother.head].position - mother.position));\n  return mother.position + rotate(mother.orientation, side * BRANCH_ANGLE) * spacing;\n}\n\n// upper bound for bindLengthSaturation; also caps the walk below\nconst MAX_BIND_LENGTH = 64u;\n\n// number of actins from idx back to the filament's minus end, counting idx, capped at max_length\nfn filament_length(idx: u32, max_length: u32) -> u32 {\n  var current = idx;\n  var n = 1u;\n  while (n < max_length && actines[current].tail != current) {\n    current = actines[current].tail;\n    n++;\n  }\n  return n;\n}\n\n@compute @workgroup_size(WGSZ)\nfn bind_actin_monomer(@builtin(global_invocation_id) id : vec3u) {\n\n  let count = arrayLength(&actines);\n  let idx = id.x;\n\n  let actin = actines[idx];\n  var p = actin.position;\n  if (controls.gActinField != 0u) {\n    if (has_connection(actin)) { return; }\n    // A free slot is a monomer equivalent in a uniform finite reservoir, not\n    // a particle at its stored position. Sample a membrane-access reaction\n    // location; only ACCEPTED transfers turn a free slot into an explicit bead.\n    // not at the nucleus: its vertices are the last ones\n    let sites = nucleus_start();\n    let site = min(u32(random_uniform(idx) * f32(sites)), sites - 1u);\n    let wall = membrane[site];\n    p = wall.position - perpendicular(wall.orientation) * (2.0 + 6.0 * random_uniform(idx));\n  }\n\n  let food_signal = polymerization_signal(p);\n  let food_nearby = food_signal > controls.foodNearbyThreshold;\n  let lamellipodium_signal = load_texture(parameter_fields, LAMELLIPODIUM, as_vec2i(p));\n\n  // cancel if not a monomer and no food nearby\n  if (has_connection(actin) || !food_nearby) {\n    return;\n  }\n  atomicAdd(&telemetry[TELEMETRY_CANDIDATES], 1u);\n\n  let tangent = actin.orientation;\n  let normal = vec2<f32>(-tangent.y, tangent.x);\n\n  // weak steric forcess\n  let range = f32(controls.actinCohesionRange);\n  var neighborStruct = NeighborStruct(idx, 999999.9);\n  // plus ends nearby win over monomers: elongation is fast, nucleating a new filament from two monomers is slow\n  var headStruct = NeighborStruct(idx, 999999.9);\n  // in the lamellipodium field, monomers next to the side of a filament can nucleate a branch on it\n  var motherStruct = NeighborStruct(idx, 999999.9);\n\n  let sampleCount = 6; \n  for (var i = 0.0; i < f32(sampleCount); i += 1.0) {\n    let angle2 = 2.0 * PI * (i / f32(sampleCount));\n    let sampleDir = vec2f(cos(angle2), sin(angle2));\n    // make a radius that is subject to randomness\n    let radius = 0.0 + random_uniform(idx) * 1.0; // random radius between 0 and 1\n    let sample_pos = p + radius * range * 2.0 * sampleDir;\n\n\n    let dist = length(p - sample_pos);\n\n    // monomers look for polymers to connect to. The head layer is never cleared, so only trust heads\n    // that are still close to where they wrote themselves\n    let headSignal = load_texture_index(HEAD_INDEX, as_vec2i(sample_pos));\n    if (headSignal > 0) {\n      let idxH = headSignal - 1;\n      let head = actines[idxH];\n      let headDist = length(p - head.position);\n      if (idxH != idx && growing_head(head) && headDist < ACTIN_DROP_DISTANCE * controls.equilibrium_line_distance + 2.0 * range && headDist < headStruct.distance) {\n        headStruct = NeighborStruct(idxH, headDist);\n      }\n    }\n\n    // the polymer layer isn't cleared either\n    let polymerSignal = load_texture_index(POLYMER_INDEX, as_vec2i(sample_pos));\n    if (polymerSignal > 0 && lamellipodium_signal > controls.foodNearbyThreshold) {\n      let idxM = polymerSignal - 1;\n      let motherDist = length(p - actines[idxM].position);\n      if (actines[idxM].subtype != FILOPODIAL_ACTIN && has_both_connections(actines[idxM]) && motherDist < 2.0 * range + 1.0 && motherDist < motherStruct.distance) {\n        motherStruct = NeighborStruct(idxM, motherDist);\n      }\n    }\n\n    if (controls.gActinField != 0u) { continue; }\n    let actinSignal = load_texture_index(ACTIN_INDEX, as_vec2i(sample_pos));\n    if (actinSignal <= 0) {\n      continue;\n    }\n\n    let idxN = actinSignal - 1;\n    let neighbor = actines[idxN];\n    // NOTE: simplify more; Maybe already just bind to the first one instead of closest. Way easier.\n    let available = is_head(neighbor) || is_disconnected(neighbor);\n\n    // skip if not available or self\n    if (!available || idxN == idx){\n      continue;\n    }\n\n    // maybe not necessary. Just get a random one\n    if (dist < neighborStruct.distance) {\n        neighborStruct = NeighborStruct(idxN, dist);\n    } else if (dist == neighborStruct.distance && random_uniform(idx) < 0.3) {\n        neighborStruct = NeighborStruct(idxN, dist);\n    }\n  }\n\n  if (headStruct.idx != idx) {\n    neighborStruct = headStruct;\n    atomicAdd(&telemetry[TELEMETRY_HEAD_FOUND], 1u);\n  } else if (motherStruct.idx != idx) {\n    // branching (Arp2/3): the monomer becomes the root of a new filament on the side of the mother.\n    // Only the monomer changes, the mother keeps its own head and tail\n    if (random_uniform(idx) < controls.branchProbability * sensory_gain() * lamellipodium_signal &&\n        (controls.gActinField == 0u || inside_membrane(p)) &&\n        atomicCompareExchangeWeak(&connectionLocks[idx], 0, 1).exchanged) {\n      let mother = actines[motherStruct.idx];\n      let side = select(-1.0, 1.0, random_uniform(idx) < 0.5);\n      let branchPoint=branch_position(mother,side);\n      if(exploratory_model() && (!inside_membrane(branchPoint) ||\n        first_crossings(mother.position,branchPoint,branchPoint).first<1.0 || !mechanical_birth_clear(mother.position,branchPoint))){\n        atomicStore(&connectionLocks[idx],0);return;\n      }\n      actines[idx].tail = motherStruct.idx;\n      actines[idx].age = 0.0;\n      actines[idx].position = branchPoint;\n      actines[idx].orientation = rotate(mother.orientation, side * BRANCH_ANGLE);\n      store_texture(parameter_fields, RECENCY, as_vec2i(p), 1.0);\n      atomicAdd(&telemetry[TELEMETRY_BRANCHED], 1u);\n    }\n    return;\n  }\n\n  if (controls.gActinField != 0u && neighborStruct.idx == idx && (idx & 1u) == 0u) {\n    // A nucleus consumes two distinct free slots. Paired locks prevent double\n    // consumption when the partner is also recruited by a growing filament.\n    let partner = idx + 1u;\n    let dilution = reaction_dilution();\n    if (partner < count && is_disconnected(actines[partner]) &&\n        random_uniform(idx) < min(0.25, 0.02 * controls.bindProb * food_signal * dilution) && inside_membrane(p)) {\n      let theta = random_uniform(idx) * 2.0 * PI;\n      var direction = vec2<f32>(cos(theta), sin(theta));\n      if(controls.frontAlignment>0.0) {\n        let axis=growth_axis(p);\n        let biased=mix(direction,axis,controls.frontAlignment);\n        direction=select(axis,normalize_safely(biased),dot(biased,biased)>1e-8);\n      }\n      let q = p + controls.equilibrium_line_distance * direction;\n      if (!inside_membrane(q)) { return; }\n      if(exploratory_model() && (first_crossings(p,q,q).first<1.0 || !mechanical_birth_clear(p,q))){return;}\n      let locked = atomicCompareExchangeWeak(&connectionLocks[idx], 0, 1).exchanged;\n      if (!locked) { return; }\n      if (!atomicCompareExchangeWeak(&connectionLocks[partner], 0, 1).exchanged) {\n        atomicStore(&connectionLocks[idx], 0); return;\n      }\n      if (!is_disconnected(actines[idx]) || !is_disconnected(actines[partner])) {\n        atomicStore(&connectionLocks[idx], 0); atomicStore(&connectionLocks[partner], 0); return;\n      }\n      actines[idx].position = p; actines[partner].position = q;\n      actines[idx].orientation = direction; actines[partner].orientation = direction;\n      actines[idx].head = partner; actines[partner].tail = idx;\n      actines[idx].age = 0.0; actines[partner].age = 0.0;\n      atomicAdd(&telemetry[TELEMETRY_BOUND], 1u);\n    }\n    return;\n  }\n\n  // 3. Handle binding with neighborStruct\n  if (neighborStruct.idx != idx) {\n    atomicAdd(&telemetry[TELEMETRY_NEIGHBOR_FOUND], 1u);\n    // bind probability depends on the length L of the filament we'd join: bindProb for a lone monomer,\n    // bindProb * bindLengthFloor for short filaments, growing as bindProb * L from L = bindLengthFloor\n    // up to L = bindLengthSaturation\n    let neighborMin = actines[neighborStruct.idx].tail;\n    var dilution = 1.0;\n    if (controls.gActinField != 0u) {\n      dilution = reaction_dilution();\n    }\n    let rnd = random_uniform(idx) / max(0.01, food_signal * dilution);\n    let max_length = clamp(controls.bindLengthSaturation, controls.bindLengthFloor, MAX_BIND_LENGTH);\n    // cheap early outs before walking the filament\n    if (rnd > controls.bindProb * f32(max_length)) {\n      return;\n    }\n    let is_monomer = neighborMin == actines[neighborStruct.idx].id;\n    if (is_monomer && rnd > controls.bindProb) {\n      return;\n    }\n    if (!is_monomer && rnd > controls.bindProb * f32(controls.bindLengthFloor) &&\n        rnd > controls.bindProb * f32(filament_length(neighborStruct.idx, max_length))) {\n      return;\n    }\n    atomicAdd(&telemetry[TELEMETRY_PASSED_PROB], 1u);\n    if (controls.gActinField != 0u && !inside_membrane(p)) { return; }\n    var inserted=p;\n    if(exploratory_model()){\n      let origin=actines[neighborStruct.idx].position;\n      let delta=origin-actines[neighborMin].position;\n      let axis=select(growth_axis(origin),normalize_safely(delta),length(delta)>1e-5);\n      inserted=origin+axis*ACTIN_DROP_DISTANCE*controls.equilibrium_line_distance;\n      // Membrane-access reaction: neither endpoints nor a newly formed bond may cross a wall.\n      if(!inside_membrane(inserted) || first_crossings(origin,inserted,inserted).first<1.0 || !mechanical_birth_clear(origin,inserted)){return;}\n    }\n    if (atomicCompareExchangeWeak(&connectionLocks[neighborStruct.idx], 0, 1).exchanged && atomicCompareExchangeWeak(&connectionLocks[idx], 0, 1).exchanged) {\n      // locked the target and self\n      // atomicStore(&connectionLocks[idx], 1);\n      if (actines[neighborStruct.idx].head != actines[neighborStruct.idx].id || actines[idx].tail != actines[idx].id ) {\n        atomicStore(&connectionLocks[neighborStruct.idx], 0);\n        atomicStore(&connectionLocks[idx], 0);\n        return;\n      }\n      actines[idx].tail = neighborStruct.idx;\n      actines[neighborStruct.idx].head = idx;\n      actines[idx].age = 0.0;\n      if (is_monomer) { actines[neighborStruct.idx].age = 0.0; }\n      atomicAdd(&telemetry[TELEMETRY_BOUND], 1u);\n      if (!is_monomer) {\n        atomicAdd(&telemetry[TELEMETRY_ELONGATED], 1u);\n      }\n\n      // Mark the binding location with high recency value\n      store_texture(parameter_fields, RECENCY, as_vec2i(p), 1.0);\n\n      // directors start along the bond; a monomer that nucleates a filament takes the same one\n      // In exploration, p is a sampled reservoir recruitment location, NOT the\n      // accepted bead position. Its direction may be backward or zero even when\n      // the actual inserted bond points forward. The barbed-end load in this\n      // same step must see the director of that real bond.\n      let bondDirection = normalize_safely(select(p,inserted,exploratory_model()) - actines[neighborStruct.idx].position);\n      actines[idx].orientation = bondDirection;\n      if (is_monomer) {\n        actines[neighborStruct.idx].orientation = bondDirection;\n      }\n\n      // also put the actin exactly on the polymer + direction\n      if (neighborMin >= 0) {\n        let direction = normalize_safely(actines[neighborStruct.idx].position - actines[neighborMin].position);\n        let newPosition = actines[neighborStruct.idx].position + direction * ACTIN_DROP_DISTANCE * controls.equilibrium_line_distance; // Move forward from current position\n        actines[idx].position = select(newPosition,inserted,exploratory_model());\n      }\n    }\n  }\n}\n\n@compute @workgroup_size(WGSZ)\nfn unbind_min_pole(@builtin(global_invocation_id) id : vec3u) {\n\n  let idx = id.x;  \n  let actin = actines[idx];\n  if (is_disconnected(actin)) { actines[idx].age=0.0; return; }\n  actines[idx].age=min(actin.age+1.0,1e7);\n  if(actin.subtype == FILOPODIAL_ACTIN) { return; }\n  let rear=rear_maturity(actin.position,actin.age);\n  let extra=controls.rearTurnover*sensory_gain()*rear;\n\n  if (is_tail(actin) && random_uniform(idx) < min(0.5,controls.disconnection_probability+extra)) {\n    if (actines[idx].head != idx) {\n      disconnect_from_head(idx, &actines);\n      atomicAdd(&telemetry[TELEMETRY_UNBOUND], 1u);\n      if(front_fraction(actin.position)<0.5){atomicAdd(&telemetry[TELEMETRY_REAR_LOSS],1u);}\n      else {atomicAdd(&telemetry[TELEMETRY_FRONT_LOSS],1u);}\n    }\n  }\n\n  // Aged rear barbed ends are capped against elongation and can peel back.\n  // A one-bead branch must detach only itself, never its mother's own head.\n  if (extra>0.0 && is_head(actin) && random_uniform(idx)<extra) {\n    let current=actines[idx];\n    if(current.tail!=idx) {\n      if(actines[current.tail].head==idx){disconnect_from_tail(idx,&actines);}\n      else {actines[idx].tail=idx;}\n      atomicAdd(&telemetry[TELEMETRY_REAR_HEAD_LOSS],1u);\n    }\n  }\n\n  // a branch comes off its mother at random, or once the mother actin has depolymerized\n  // (it is then a free monomer, or may already have been rebound somewhere else)\n  if (is_branch_root(idx, &actines)) {\n    let mother = actines[actin.tail];\n    let lost_mother = !has_both_connections(mother) || length(mother.position - actin.position) > BRANCH_MAX_DISTANCE;\n    if (lost_mother || random_uniform(idx) < min(0.5,controls.debranchProbability+0.25*extra)) {\n      actines[idx].tail = idx;\n      atomicAdd(&telemetry[TELEMETRY_DEBRANCHED], 1u);\n    }\n  }\n}\n\n\n@compute @workgroup_size(WGSZ)\nfn membrane_to_textures(@builtin(global_invocation_id) id : vec3u) {\n\n  let count = arrayLength(&membrane);\n  let idx = id.x;\n  if (idx >= count) {\n    return;\n  }\n\n  var segment = membrane[idx];\n  let p = segment.position;\n  let tangent = segment.orientation;\n\n  let normalized_arc_len = front_coordinate(p,segment.arc_length / f32(count));\n  // Inner loops (phagosome, nucleus) are rasterized as walls below but emit no polarity fields.\n  let plasma = segment.subtype == MEMBRANE;\n  let exploratory=exploratory_signal(p);\n\n  // Receptor engagement (colony only): where another cell's membrane is within reach but not yet\n  // bound, emit the polymerization field so this cell's own network pushes the rim onward.\n  if (plasma && exploratory<0.0 && controls.contactSignal > 0.0) {\n    if (atomicLoad(&mechanical_forces[contact_base() + controls.membraneCount + idx].x) >= 65536) { // low bits: filopodium tip bound flag\n      store_texture(parameter_fields, LAMELLIPODIUM, as_vec2i(p), controls.contactSignal);\n    }\n  }\n\n  if(plasma && exploratory>=0.0){\n    // Broad local assembly sites, rather than one prescribed leading-edge patch.\n    let contact=select(0.0,controls.contactSignal,atomicLoad(&mechanical_forces[contact_base()+controls.membraneCount+idx].x)>=65536);\n    let signal=max(contact,controls.lamellipodiumStrength*max(0.0,exploratory-0.12)*2.0);\n    // Several membrane nodes share a texel. Atomic reduction prevents an\n    // inactive neighbour from erasing a narrow receptor-driven assembly site.\n    record_assembly_source(p,signal,(atomicLoad(&mechanical_forces[contact_base()+controls.membraneCount+idx].x)&8)!=0);\n  }\n  if plasma && exploratory<0.0 && controls.movementMode == MOVE_EAST {\n    // polymerization patch around the selected front (arc 0 when cue is off)\n    if (arc_distance(normalized_arc_len, 0.0) < controls.polymerizationPatchSize * 0.5) {\n      store_texture(parameter_fields, CONNECTION_PROBABILITY, as_vec2i(p), 1.0);\n    }\n  }\n\n  // lamellipodium: a broad field at the selected front (the right side at reset)\n  if (plasma && exploratory<0.0 && arc_distance(normalized_arc_len, 0.0) < controls.lamellipodiumWidth * 0.5) {\n    store_texture(parameter_fields, LAMELLIPODIUM, as_vec2i(p), controls.lamellipodiumStrength);\n  }\n\n  // short-lived sprout sites scheduled on the CPU: (center arc length, half width in nodes, strength, unused)\n  for (var i = 0; i < MAX_SPROUT_SITES; i++) {\n    let site = controls.sproutSites[i];\n    if (plasma && exploratory<0.0 && site.z > 0.0 && arc_distance(normalized_arc_len, site.x) * f32(count) < site.y) {\n      store_texture(parameter_fields, CONNECTION_PROBABILITY, as_vec2i(p), site.z);\n    }\n  }\n\n  // rasterize the whole edge to the head, so a stretched membrane has no gaps for actin to leak through\n  let edge = membrane[segment.head].position - p;\n  let edge_length = min(length(edge), 32.0);\n  let edge_dir = normalize_safely(edge);\n  // 5.0 renders green, 4.0 blue: mark every 20th node. Edges are sub-pixel, so a lone blue node gets\n  // overwritten by its green neighbours; colouring a short run of nodes keeps a visible blue dash.\n  let debug_color = select(5.0, 4.0, idx % 20u < 4u);\n  for (var t = -1.0; t <= edge_length; t += 1.0) {\n    let q = p + t * edge_dir;\n    store_texture(steric_potential, STIGMERGYMEMBRANE, as_vec2i(q), 1.0);\n    store_texture(parameter_fields, DEBUG, as_vec2i(q), debug_color);\n  }\n}\n\n@compute @workgroup_size(WGSZ)\nfn actines_to_textures(@builtin(global_invocation_id) id : vec3u) {\n  let idx = id.x;\n  if (idx >= controls.actinCount) {\n    return;\n  }\n\n  let actin = actines[idx];\n  if (controls.gActinField != 0u && is_disconnected(actin)) {\n    atomicStore(&connectionLocks[idx], 0);\n    return;\n  }\n  let p = actin.position;\n  let tangent = actin.orientation;\n  let normal = vec2<f32>(-tangent.y, tangent.x);\n  let direction = tangent * normal;\n\n  if (is_disconnected(actin)) {\n    // TODO: maybe smooth with a sigmoid function?\n    store_texture(steric_potential, STIGMERGYMONOMER, as_vec2i(p), load_texture(steric_potential, STIGMERGYMONOMER, as_vec2i(p)) + 0.01);\n  }\n  else {\n    // the polymer field pushes the membrane, plus ends included\n    store_texture(steric_potential, STIGMERGYPOLYMER, as_vec2i(p), 1.0);\n    // read by the actin repulsion; branch nucleation only takes interior actins from it\n    store_texture_index(POLYMER_INDEX, as_vec2i(p), idx + 1);\n    if(controls.colourAge!=0u){store_texture(parameter_fields,ACTIN_AGE,as_vec2i(p),actin.age);}\n  }\n\n  // this is just for rendering!\n  store_texture_index(SEGMENT_INDEX, as_vec2i(p), idx + 1);\n  if (is_branch_root(idx, &actines)) {\n    store_texture(parameter_fields, DEBUG, as_vec2i(p), 4.0); // 4.0 renders blue\n    // the mother actin is the junction: tail, head and this branch give it degree 3\n    store_texture(parameter_fields, DEBUG, as_vec2i(actines[actin.tail].position), 4.0);\n  }\n\n  let food_nearby = polymerization_signal(p) > 0.001;\n  if (growing_head(actin) && food_nearby) {\n    let tail = actines[actin.tail];\n    let direction = normalize_safely(p - tail.position);\n    let dropPosition = p + direction * ACTIN_DROP_DISTANCE * controls.equilibrium_line_distance; // Move forward from current position\n\n    // Set high recency for head segments\n    store_texture(parameter_fields, RECENCY, as_vec2i(p), 1.0);\n\n    store_texture_index(HEAD_INDEX, as_vec2i(dropPosition), idx + 1);\n    atomicAdd(&telemetry[TELEMETRY_HEADS_IN_FIELD], 1u);\n    store_texture(parameter_fields, DEBUG, as_vec2i(dropPosition), 2.0);\n    // 0 means it's available to connect\n    // TODO: CAN'T WE DO THIS ELSEWHERE? LIKE A FINISH STEP IN THE PIPELINE? \n    atomicStore(&connectionLocks[idx], 0);\n  }\n  else if (is_disconnected(actin)) {\n    // 0 means it's available to connect\n    store_texture_index(ACTIN_INDEX, as_vec2i(p), idx + 1);\n    atomicStore(&connectionLocks[idx], 0);\n  }\n  else {\n    // 1 means it cannot connect\n    atomicStore(&connectionLocks[idx], 1);\n  }\n}\n\n// Each 16x16 workgroup copies its tile plus a 1-pixel border into workgroup memory once, then blurs from\n// there: ~1.3 texture loads per pixel per layer instead of 9.\nconst BLUR_TILE = 18;\nconst BLUR_LAYERS = 6;\nvar<workgroup> blur_tile: array<array<f32, BLUR_TILE * BLUR_TILE>, BLUR_LAYERS>;\n\nfn load_current_blur_layer(layer: u32, p: vec2i) -> f32 {\n  switch layer {\n    case 0u: { return load_texture(steric_potential, STIGMERGYMONOMER, p); }\n    case 1u: { return load_texture(steric_potential, STIGMERGYPOLYMER, p); }\n    case 2u: { return load_texture(steric_potential, STIGMERGYMEMBRANE, p); }\n    case 3u: { return load_texture(parameter_fields, CONNECTION_PROBABILITY, p); }\n    case 4u: { return load_texture(parameter_fields, LAMELLIPODIUM, p); }\n    default: { if(exploratory_model()){return load_texture(parameter_fields,CUP_SIGNAL,p);}return 0.0; }\n  }\n}\nfn load_blur_layer(layer:u32,p:vec2i)->f32{\n  if(exploratory_model()){return frozen_blur_layer(layer,p);}\n  return load_current_blur_layer(layer,p);\n}\n@compute @workgroup_size(16,16)\nfn freeze_reaction_fields(@builtin(global_invocation_id) id:vec3u){\n  if(!exploratory_model()||any(id.xy>=vec2u(canvas.size))){return;}\n  freeze_field_pixel(vec2i(id.xy));\n}\n\n// same 3x3 kernel as gaussian_blur: center 8, adjacents 2, diagonals 1, normalized by 20\nfn blur_from_tile(layer: u32, local: vec2i) -> f32 {\n  let c = (local.y + 1) * BLUR_TILE + local.x + 1;\n  let t = &blur_tile[layer];\n  return (\n    2.0 * ((*t)[c - 1] + (*t)[c + 1] + (*t)[c - BLUR_TILE] + (*t)[c + BLUR_TILE]) +\n    (*t)[c - BLUR_TILE - 1] + (*t)[c - BLUR_TILE + 1] + (*t)[c + BLUR_TILE - 1] + (*t)[c + BLUR_TILE + 1] +\n    8.0 * (*t)[c]\n  ) / 20.0;\n}\n\n@compute @workgroup_size(16, 16)\nfn update_textures(@builtin(global_invocation_id) id : vec3u, @builtin(workgroup_id) wid : vec3u, @builtin(local_invocation_index) li : u32) {\n  let origin = vec2i(wid.xy) * 16 - 1;\n  for (var k = li; k < BLUR_TILE * BLUR_TILE; k += 256u) {\n    let q = origin + vec2i(i32(k % BLUR_TILE), i32(k / BLUR_TILE));\n    for (var layer = 0u; layer < BLUR_LAYERS; layer++) {\n      blur_tile[layer][k] = load_blur_layer(layer, q);\n    }\n  }\n  workgroupBarrier();\n\n  let p = vec2i(id.xy);\n  if (any(p >= canvas.size)) {\n    return;\n  }\n  let local = p - origin - 1;\n\n  // blur and decay in one pass; the particles only read these fields after both\n  store_texture(steric_potential, STIGMERGYMONOMER, p, 0.997*blur_from_tile(0u, local));\n  store_texture(steric_potential, STIGMERGYPOLYMER, p, 0.75*blur_from_tile(1u, local));\n  store_texture(steric_potential, STIGMERGYMEMBRANE, p, 0.95*blur_from_tile(2u, local));\n  // fast decay keeps the polymerization field local, so sprout sites make thin protrusions instead of broad bulges\n  store_texture(parameter_fields, CONNECTION_PROBABILITY, p, controls.polymerizationFieldDecay*blur_from_tile(3u, local));\n  store_texture(parameter_fields, LAMELLIPODIUM, p, controls.lamellipodiumFieldDecay*blur_from_tile(4u, local));\n  if(exploratory_model()){store_texture(parameter_fields,CUP_SIGNAL,p,0.99*blur_from_tile(5u,local));}\n}\n\n// layers only used for rendering; cleared once per frame, before the frame's last step\n@compute @workgroup_size(16, 16)\nfn clear_render_layers(@builtin(global_invocation_id) id : vec3u) {\n  let p = vec2i(id.xy);\n\n  store_texture_index(SEGMENT_INDEX, p, 0);\n  store_texture(parameter_fields, DEBUG, p, 0.0);\n  if(controls.colourAge!=0u){store_texture(parameter_fields,ACTIN_AGE,p,0.0);}\n  store_texture(parameter_fields, RECENCY, p, 0.99*load_texture(parameter_fields, RECENCY, p)); // ~0.9995 per step at 20 steps per frame\n}\n\n@compute @workgroup_size(WGSZ)\nfn reset_membrane(@builtin(global_invocation_id) id : vec3u) {\n  let count = arrayLength(&membrane);\n  let idx = id.x;\n  \n  if (idx >= count) {\n    return;\n  }\n\n  \n  let center = vec2<f32>(canvas.size) * 0.5;\n  // start at rest length, so the membrane begins relaxed instead of collapsing from far outside the actin\n  let radius = f32(count) * controls.membraneRestLength / (2.0 * PI);\n  let angle =  2 * PI * f32(idx) / f32(count);\n  membrane[idx].id = idx;\n  membrane[idx].subtype = MEMBRANE;\n  membrane[idx].position.x = center.x + radius * cos(angle);\n  membrane[idx].position.y = center.y + radius * sin(angle);\n\n  membrane[idx].orientation.x = -sin(angle);\n  membrane[idx].orientation.y = cos(angle);\n\n  membrane[idx].tail = (idx + count + 1) % count;\n  membrane[idx].head = (idx + count - 1) % count;\n  membrane[idx].arc_length = f32(idx);\n  membrane[idx].age = 0.0;\n  \n\n}\n\n@compute @workgroup_size(WGSZ)\nfn reset_actin(@builtin(global_invocation_id) id : vec3u) {\n  let idx = id.x;\n\n  // actines\n  let center = vec2<f32>(canvas.size) * 0.5;\n  let radius = min(center.x, center.y) * 0.5;\n  // distribute around a circle\n  let current_angle = random_uniform(idx) * 2.0 * PI;\n  let normalized_radius = sqrt(random_uniform(idx)) * radius * 0.3;\n\n  let xt = center.x + normalized_radius * cos(current_angle);\n  let yt = center.y + normalized_radius * sin(current_angle);\n  actines[idx].position = vec2<f32>(xt, yt);\n\n  let random_angle = random_uniform(idx);\n  actines[idx].orientation = vec2<f32>(cos(random_angle * 2.0 * PI), sin(random_angle * 2.0 * PI));\n\n  actines[idx].id = idx;\n  actines[idx].subtype = ACTIN;\n\n  actines[idx].head = idx;\n  actines[idx].tail = idx;\n  actines[idx].age = 0.0;\n}\n";

/***/ }),

/***/ "./src/simulate.ts":
/*!*************************!*\
  !*** ./src/simulate.ts ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createSimulationPipelines: () => (/* binding */ createSimulationPipelines),
/* harmony export */   finishMechanicalTransaction: () => (/* binding */ finishMechanicalTransaction),
/* harmony export */   runContactRepair: () => (/* binding */ runContactRepair),
/* harmony export */   runEnclosure: () => (/* binding */ runEnclosure),
/* harmony export */   runSimulationStep: () => (/* binding */ runSimulationStep)
/* harmony export */ });
function createSimulationPipelines(device, module, layout) {
    return {
        resolveCue: device.createComputePipeline({ layout, compute: { module, entryPoint: "resolve_front_cue" } }),
        drawCue: device.createComputePipeline({ layout, compute: { module, entryPoint: "draw_resolved_cue" } }),
        measureEnclosure: device.createComputePipeline({ layout, compute: { module, entryPoint: "measure_enclosure" } }),
        volumeMobility: device.createComputePipeline({ layout, compute: { module, entryPoint: "measure_volume_mobility" } }),
        buildEnclosureRows: device.createComputePipeline({ layout, compute: { module, entryPoint: "build_enclosure_rows" } }),
        drawReservoir: device.createComputePipeline({ layout, compute: { module, entryPoint: "draw_reservoir_compartment" } }),
        projectEnclosureArea: device.createComputePipeline({ layout, compute: { module, entryPoint: "project_enclosure_area" } }),
        projectEnclosurePressure: device.createComputePipeline({ layout, compute: { module, entryPoint: "project_enclosure_pressure" } }),
        projectRoundedVolume: device.createComputePipeline({ layout, compute: { module, entryPoint: "project_rounded_volume" } }),
        containFilamentPoints: device.createComputePipeline({ layout, compute: { module, entryPoint: "contain_filament_points" } }),
        containFilamentBonds: device.createComputePipeline({ layout, compute: { module, entryPoint: "contain_filament_bonds" } }),
        snapshotMechanics: device.createComputePipeline({ layout, compute: { module, entryPoint: "snapshot_mechanics" } }),
        freezeMembrane: device.createComputePipeline({ layout, compute: { module, entryPoint: "freeze_membrane_geometry" } }),
        freezeActin: device.createComputePipeline({ layout, compute: { module, entryPoint: "freeze_actin_geometry" } }),
        actinLengths: device.createComputePipeline({ layout, compute: { module, entryPoint: "actin_length_updates" } }),
        clearAssembly: device.createComputePipeline({ layout, compute: { module, entryPoint: "clear_assembly_sources" } }),
        resolveAssembly: device.createComputePipeline({ layout, compute: { module, entryPoint: "resolve_assembly_sources" } }),
        freezeFields: device.createComputePipeline({ layout, compute: { module, entryPoint: "freeze_reaction_fields" } }),
        motorLinks: device.createComputePipeline({ layout, compute: { module, entryPoint: "motor_links" } }),
        membraneTethers: device.createComputePipeline({ layout, compute: { module, entryPoint: "membrane_tethers" } }),
        applyMechanicalForces: device.createComputePipeline({ layout, compute: { module, entryPoint: "apply_mechanical_forces" } }),
        drawMechanicalLinks: device.createComputePipeline({ layout, compute: { module, entryPoint: "draw_mechanical_links" } }),
        lineConstraint: device.createComputePipeline({ layout, compute: { module, entryPoint: "line_constraint_updates" } }),
        membraneTangentialFlow: device.createComputePipeline({ layout, compute: { module, entryPoint: "membrane_tangential_flow" } }),
        orientationUpdate: device.createComputePipeline({ layout, compute: { module, entryPoint: "orientation_updates" } }),
        cosseratUpdate: device.createComputePipeline({ layout, compute: { module, entryPoint: "cosserat_updates" } }),
        resetActin: device.createComputePipeline({ layout, compute: { module, entryPoint: "reset_actin" } }),
        resetMembrane: device.createComputePipeline({ layout, compute: { module, entryPoint: "reset_membrane" } }),
        stericForceUpdate: device.createComputePipeline({ layout, compute: { module, entryPoint: "steric_force_updates" } }),
        actinBind: device.createComputePipeline({ layout, compute: { module, entryPoint: "bind_actin_monomer" } }),
        actinPolymerPosition: device.createComputePipeline({ layout, compute: { module, entryPoint: "update_actin_polymer_position" } }),
        actinMonomerPosition: device.createComputePipeline({ layout, compute: { module, entryPoint: "update_actin_monomer_position" } }),
        unbindMinPole: device.createComputePipeline({ layout, compute: { module, entryPoint: "unbind_min_pole" } }),
        membraneToTextures: device.createComputePipeline({ layout, compute: { module, entryPoint: "membrane_to_textures" } }),
        actinesToTextures: device.createComputePipeline({ layout, compute: { module, entryPoint: "actines_to_textures" } }),
        clearRenderLayers: device.createComputePipeline({ layout, compute: { module, entryPoint: "clear_render_layers" } }),
        updateTextures: device.createComputePipeline({ layout, compute: { module, entryPoint: "update_textures" } }),
    };
}
function dispatch(pass, pipeline, x, y = 1) {
    pass.setPipeline(pipeline);
    pass.dispatchWorkgroups(x, y);
}
function finishMechanicalTransaction(pass, tx, counts) {
    const n = counts.ACTIN + counts.MEMBRANE;
    const area = () => { dispatch(pass, tx.freeze, n); dispatch(pass, tx.areas, counts.MEMBRANE); };
    const check = () => { dispatch(pass, tx.prepare, 1); dispatch(pass, tx.sweeps, n); dispatch(pass, tx.validateAreas, counts.MEMBRANE); dispatch(pass, tx.decide, 1); };
    area();
    check();
    // Clean candidates skip all further pair scans on GPU. Conflicted proposals
    // alternate coupled contact updates and exact compartment-area retraction.
    for (let iteration = 0; iteration < 6; iteration++) {
        dispatch(pass, tx.freeze, n);
        dispatch(pass, tx.clear, n);
        dispatch(pass, tx.contacts, n);
        dispatch(pass, tx.apply, n);
        area();
        check();
    }
    for (let attempt = 0; attempt < 6; attempt++) {
        dispatch(pass, tx.backtrack, n);
        area();
        check();
    }
    dispatch(pass, tx.finish, n);
}
function guardBoundary(pass, guard, n, stage) {
    dispatch(pass, guard.snapshot, n);
    dispatch(pass, guard.detect, n);
    dispatch(pass, guard.backtrack, n);
    // No readback: a clean first check skips all subsequent pair scans on GPU.
    // A local rollback can expose a new neighbouring conflict. Propagate that
    // conservative correction locally before shrinking/rejecting the whole cell.
    for (let attempt = 0; attempt < 7; attempt++) {
        dispatch(pass, guard.prepare, 1);
        dispatch(pass, guard.snapshotAgain, n);
        dispatch(pass, guard.detectAgain, n);
        dispatch(pass, guard.backtrack, n);
    }
    for (let attempt = 0; attempt < 4; attempt++) {
        dispatch(pass, guard.prepare, 1);
        dispatch(pass, guard.snapshotAgain, n);
        dispatch(pass, guard.detectAgain, n);
        dispatch(pass, guard.shrink, n);
    }
    dispatch(pass, guard.prepare, 1);
    dispatch(pass, guard.snapshotAgain, n);
    dispatch(pass, guard.detectAgain, n);
    dispatch(pass, stage, 1);
    dispatch(pass, guard.reject, n);
}
function runSimulationStep(device, pipelines, bindGroup, workgroupCounts, textureWorkgroupCount, lineConstraintFunction, frameNr, isLastStepOfFrame, enclosure = false, persistentPolarity = false, queryInfo, extensions, sensoryGroup) {
    // One submission per fixed step. Dispatch order and iteration counts are
    // unchanged; dispatch boundaries retain storage dependencies. Uniform writes
    // remain BEFORE each step submission, so sprouts are not overwritten by the
    // last step's values when several fixed steps share an animation frame.
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass({
        ...(queryInfo?.isFirstStep && {
            timestampWrites: {
                querySet: queryInfo.querySet,
                beginningOfPassWriteIndex: 0,
                endOfPassWriteIndex: 1,
            },
        }),
    });
    pass.setBindGroup(0, bindGroup);
    if (sensoryGroup)
        pass.setBindGroup(1, sensoryGroup);
    if (extensions?.boundary)
        dispatch(pass, extensions.boundary.save, workgroupCounts.MEMBRANE);
    if (persistentPolarity)
        dispatch(pass, pipelines.measureEnclosure, 1);
    if (extensions?.sense)
        dispatch(pass, extensions.sense, 1);
    if (extensions?.explore)
        dispatch(pass, extensions.explore, 1);
    dispatch(pass, pipelines.resolveCue, 1);
    if (isLastStepOfFrame) {
        dispatch(pass, pipelines.clearRenderLayers, ...textureWorkgroupCount);
    }
    if (extensions?.transaction)
        dispatch(pass, extensions.transaction.save, workgroupCounts.ACTIN + workgroupCounts.MEMBRANE);
    dispatch(pass, pipelines.stericForceUpdate, workgroupCounts.MEMBRANE);
    lineConstraintFunction(pass);
    // The nucleus disc is also restored before the first containment of the step,
    // so that the actin is held against a disc and not against steric dents.
    if (extensions) {
        dispatch(pass, extensions.nucleus.measure, 1);
        dispatch(pass, extensions.nucleus.restore, 1);
    }
    if (extensions?.boundary)
        guardBoundary(pass, extensions.boundary, workgroupCounts.MEMBRANE, extensions.boundary.preRejection);
    if (extensions?.transaction)
        finishMechanicalTransaction(pass, extensions.transaction, workgroupCounts);
    if (enclosure)
        dispatch(pass, pipelines.buildEnclosureRows, Math.ceil((textureWorkgroupCount[1] * 16) / 4));
    if (extensions)
        dispatch(pass, extensions.growth, 1);
    if (extensions?.transaction)
        dispatch(pass, extensions.transaction.save, workgroupCounts.ACTIN + workgroupCounts.MEMBRANE);
    if (extensions?.relax)
        dispatch(pass, extensions.relax, 1);
    if (extensions?.sleeves)
        dispatch(pass, extensions.sleeves, workgroupCounts.MEMBRANE);
    if (extensions?.transaction)
        finishMechanicalTransaction(pass, extensions.transaction, workgroupCounts);
    dispatch(pass, pipelines.actinBind, workgroupCounts.ACTIN);
    // Keep graph removal/age reactions outside a transaction too. Each reaction
    // still runs once per unchanged model step; the mechanical solve sees a fixed graph.
    if (extensions?.transaction)
        dispatch(pass, pipelines.unbindMinPole, workgroupCounts.ACTIN);
    if (extensions?.transaction)
        dispatch(pass, extensions.transaction.save, workgroupCounts.ACTIN + workgroupCounts.MEMBRANE);
    if (extensions?.explore)
        dispatch(pass, pipelines.freezeActin, workgroupCounts.ACTIN);
    dispatch(pass, pipelines.actinPolymerPosition, workgroupCounts.ACTIN);
    dispatch(pass, pipelines.actinMonomerPosition, workgroupCounts.ACTIN);
    if (!extensions?.transaction)
        dispatch(pass, pipelines.unbindMinPole, workgroupCounts.ACTIN);
    if (enclosure)
        encodeEnclosure(pass, pipelines, workgroupCounts, textureWorkgroupCount[1] * 16, extensions?.explore ? 4 : 1);
    if (extensions?.transaction) {
        finishMechanicalTransaction(pass, extensions.transaction, workgroupCounts);
        dispatch(pass, pipelines.measureEnclosure, 1);
        dispatch(pass, pipelines.buildEnclosureRows, Math.ceil((textureWorkgroupCount[1] * 16) / 4));
    }
    if (extensions?.explore)
        dispatch(pass, pipelines.clearAssembly, ...textureWorkgroupCount);
    dispatch(pass, pipelines.membraneToTextures, workgroupCounts.MEMBRANE);
    if (extensions?.explore)
        dispatch(pass, pipelines.resolveAssembly, ...textureWorkgroupCount);
    dispatch(pass, pipelines.actinesToTextures, workgroupCounts.ACTIN);
    if (extensions?.explore)
        dispatch(pass, pipelines.freezeFields, ...textureWorkgroupCount);
    dispatch(pass, pipelines.updateTextures, ...textureWorkgroupCount);
    const mechanicalCount = workgroupCounts.ACTIN + workgroupCounts.MEMBRANE;
    if (extensions?.transaction)
        dispatch(pass, extensions.transaction.save, mechanicalCount);
    dispatch(pass, pipelines.snapshotMechanics, mechanicalCount);
    if (extensions?.cortex)
        dispatch(pass, extensions.cortex, workgroupCounts.MEMBRANE);
    dispatch(pass, pipelines.motorLinks, 1);
    dispatch(pass, pipelines.membraneTethers, workgroupCounts.MEMBRANE);
    if (extensions?.polymerization)
        dispatch(pass, extensions.polymerization, workgroupCounts.ACTIN);
    if (extensions) {
        dispatch(pass, extensions.forces, 1);
        dispatch(pass, extensions.nucleus.measure, 1);
        dispatch(pass, extensions.nucleus.exclude, workgroupCounts.MEMBRANE);
    }
    if (extensions?.frontLoad)
        dispatch(pass, extensions.frontLoad, 1);
    dispatch(pass, pipelines.applyMechanicalForces, mechanicalCount);
    if (extensions?.nucleus.move)
        dispatch(pass, extensions.nucleus.move, 1);
    // The nucleus disc is restored after every pass that moves membrane by vertex.
    // The area projection that follows scales it as a whole, so it stays a disc,
    // and the area and actin containment then see the final membrane of the step.
    if (extensions) {
        dispatch(pass, extensions.nucleus.measure, 1);
        dispatch(pass, extensions.nucleus.restore, 1);
        dispatch(pass, extensions.nucleus.clear, workgroupCounts.MEMBRANE);
        // Phagosomes are kept inside the outline as it now is.
        dispatch(pass, extensions.nucleus.confine, workgroupCounts.MEMBRANE);
    }
    if (extensions?.boundary)
        guardBoundary(pass, extensions.boundary, workgroupCounts.MEMBRANE, extensions.boundary.forceRejection);
    if (enclosure)
        encodeEnclosure(pass, pipelines, workgroupCounts, textureWorkgroupCount[1] * 16, extensions?.explore ? 4 : 1);
    if (extensions?.boundary) {
        // The final area projection is affine in exact arithmetic but finite precision can
        // invert nearly touching edges. Certify both loops AFTER it; reject, never accept,
        // an intersecting shape. Recontain material without another area rescaling.
        const guard = extensions.boundary;
        dispatch(pass, guard.snapshot, workgroupCounts.MEMBRANE);
        dispatch(pass, guard.detect, workgroupCounts.MEMBRANE);
        dispatch(pass, guard.volumeRejection, 1);
        dispatch(pass, guard.reject, workgroupCounts.MEMBRANE);
        dispatch(pass, pipelines.measureEnclosure, 1);
        dispatch(pass, pipelines.buildEnclosureRows, Math.ceil((textureWorkgroupCount[1] * 16) / 4));
        dispatch(pass, pipelines.containFilamentPoints, workgroupCounts.ACTIN);
        for (let i = 0; i < 2; i++) {
            dispatch(pass, pipelines.snapshotMechanics, mechanicalCount);
            dispatch(pass, pipelines.containFilamentBonds, workgroupCounts.ACTIN);
        }
        dispatch(pass, extensions.nucleus.measure, 1);
    }
    if (extensions?.transaction) {
        finishMechanicalTransaction(pass, extensions.transaction, workgroupCounts);
        dispatch(pass, pipelines.measureEnclosure, 1);
        dispatch(pass, pipelines.buildEnclosureRows, Math.ceil((textureWorkgroupCount[1] * 16) / 4));
    }
    if (isLastStepOfFrame)
        dispatch(pass, pipelines.drawMechanicalLinks, 1 + workgroupCounts.MEMBRANE);
    if (isLastStepOfFrame && enclosure)
        dispatch(pass, pipelines.drawReservoir, ...textureWorkgroupCount);
    if (isLastStepOfFrame)
        dispatch(pass, pipelines.drawCue, 1);
    if (isLastStepOfFrame && extensions?.drawCortex)
        dispatch(pass, extensions.drawCortex, workgroupCounts.MEMBRANE);
    if (isLastStepOfFrame && extensions?.drawTips)
        dispatch(pass, extensions.drawTips, 1);
    pass.end();
    device.queue.submit([encoder.finish()]);
}
function runEnclosure(device, pipelines, bindGroup, counts, height, sensoryGroup, iterations = 1) {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setBindGroup(0, bindGroup);
    if (sensoryGroup)
        pass.setBindGroup(1, sensoryGroup);
    encodeEnclosure(pass, pipelines, counts, height, iterations);
    pass.end();
    device.queue.submit([encoder.finish()]);
}
// Frozen-time correction: no reactions, ages, motors, membrane motion or area
// projection. The caller verifies the full state after each bounded batch.
function runContactRepair(device, pipelines, bindGroup, counts, height, iterations, sensoryGroup) {
    const encoder = device.createCommandEncoder(), pass = encoder.beginComputePass();
    pass.setBindGroup(0, bindGroup);
    if (sensoryGroup)
        pass.setBindGroup(1, sensoryGroup);
    dispatch(pass, pipelines.buildEnclosureRows, Math.ceil(height / 4));
    for (let i = 0; i < iterations; i++) {
        dispatch(pass, pipelines.containFilamentPoints, counts.ACTIN);
        dispatch(pass, pipelines.snapshotMechanics, counts.ACTIN + counts.MEMBRANE);
        dispatch(pass, pipelines.containFilamentBonds, counts.ACTIN);
    }
    dispatch(pass, pipelines.containFilamentPoints, counts.ACTIN);
    pass.end();
    device.queue.submit([encoder.finish()]);
}
function encodeEnclosure(pass, pipelines, counts, height, iterations = 1) {
    dispatch(pass, pipelines.measureEnclosure, 1);
    for (let i = 0; i < iterations; i++) {
        dispatch(pass, pipelines.volumeMobility, counts.MEMBRANE);
        dispatch(pass, pipelines.measureEnclosure, 1);
        dispatch(pass, pipelines.freezeMembrane, counts.MEMBRANE);
        dispatch(pass, i === 0 ? pipelines.projectEnclosureArea : pipelines.projectEnclosurePressure, counts.MEMBRANE);
    }
    // Refresh the measured area after projection for the next reaction step.
    dispatch(pass, pipelines.measureEnclosure, 1);
    dispatch(pass, pipelines.projectRoundedVolume, counts.MEMBRANE);
    dispatch(pass, pipelines.measureEnclosure, 1);
    dispatch(pass, pipelines.buildEnclosureRows, Math.ceil(height / 4));
    dispatch(pass, pipelines.containFilamentPoints, counts.ACTIN);
    for (let iteration = 0; iteration < 2; iteration++) {
        dispatch(pass, pipelines.snapshotMechanics, counts.ACTIN + counts.MEMBRANE);
        dispatch(pass, pipelines.containFilamentBonds, counts.ACTIN);
    }
}


/***/ }),

/***/ "./src/sprouts.ts":
/*!************************!*\
  !*** ./src/sprouts.ts ***!
  \************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MAX_SPROUT_SITES: () => (/* binding */ MAX_SPROUT_SITES),
/* harmony export */   SproutScheduler: () => (/* binding */ SproutScheduler)
/* harmony export */ });
// Schedules short-lived polymerization sites on the membrane, so local protrusions sprout and retract.
// Each slot alternates between on (a site at a fixed membrane position) and off, with random durations,
// so the number of active sites fluctuates. Offsets land in the front 30%; the
// GPU maps them into the selected polarity frame without extra RNG draws.
const MAX_SPROUT_SITES = 8;
// half of the front region where sites can land, in normalized arc length (0.15 = front 30% of the membrane)
const FRONT_HALF_WIDTH = 0.15;
class SproutScheduler {
    random;
    slots = [];
    constructor(staggerSteps, random = Math.random) {
        this.random = random;
        for (let i = 0; i < MAX_SPROUT_SITES; i++) {
            // stagger the first switch-on over a whole on/off cycle so the sites don't all start together
            this.slots.push({ center: 0, onUntil: 0, offUntil: this.random() * staggerSteps });
        }
    }
    // Writes [center (normalized arc length), halfWidth (nodes), strength, 0] per slot into `out`.
    update(step, params, out) {
        for (let i = 0; i < MAX_SPROUT_SITES; i++) {
            const slot = this.slots[i];
            if (step >= slot.offUntil && step >= slot.onUntil) {
                slot.center = sampleCenter(params.sproutFrontBias, this.random);
                slot.onUntil = step + params.sproutOnSteps * (0.5 + this.random());
                slot.offUntil = slot.onUntil + params.sproutOffSteps * (0.5 + this.random());
            }
            const active = i < params.sproutCount && step < slot.onUntil;
            out.set([slot.center, params.sproutWidth * 0.5, active ? 1 : 0, 0], i * 4);
        }
    }
}
// Near the front (arc length 0) with probability `frontBias`, anywhere in the front region otherwise.
function sampleCenter(frontBias, random) {
    let offset = (random() - 0.5) * 2 * FRONT_HALF_WIDTH;
    if (random() < frontBias) {
        const gaussian = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
        offset = Math.max(-FRONT_HALF_WIDTH, Math.min(FRONT_HALF_WIDTH, gaussian * 0.08));
    }
    return (offset + 1) % 1;
}


/***/ }),

/***/ "./src/telemetry-analysis.ts":
/*!***********************************!*\
  !*** ./src/telemetry-analysis.ts ***!
  \***********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   TELEMETRY_COUNTERS: () => (/* binding */ TELEMETRY_COUNTERS),
/* harmony export */   TelemetryAnalysis: () => (/* binding */ TelemetryAnalysis)
/* harmony export */ });
/* harmony import */ var _occupancy__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./occupancy */ "./src/occupancy.ts");
// Pure full-snapshot diagnostics. Runs in the bounded worker, with no DOM or
// GPU access. Geometry checks, topology walks and counter semantics are shared
// by live diagnostics and every forced scientific-assay checkpoint.

const SEGMENT_WORDS = 10; // id, subtype, position(2), orientation(2), tail, head, arc_length, age
const TAIL = 6;
const HEAD = 7;
// must match the TELEMETRY_* indices in simulate.wgsl
const TELEMETRY_COUNTERS = [
    "candidates", // free monomers in the polymerization field
    "neighborFound", // ... that saw an available head or monomer nearby
    "passedProb", // ... and passed the bind probability
    "bound", // ... and won both locks
    "unbound", // minus-end depolymerizations
    "elongated", // binds onto an existing filament's plus end (bound minus elongated = new dimers)
    "headsInField", // plus ends in the polymerization field, i.e. able to elongate
    "headFound", // candidates that saw such a plus end nearby
    "branched", // new branches nucleated on the side of a filament (lamellipodium field)
    "debranched", // branches that came off their mother
    "pointContacts",
    "bondContacts",
    "rearMinusLoss",
    "frontMinusLoss",
    "rearPlusLoss",
    "tetherReleased",
];
const HISTOGRAM_EDGES = [2, 4, 8, 16, 32, 64];
class TelemetryAnalysis {
    lastCounters = null;
    lastStep = 0;
    // explicit fields rather than constructor parameter properties: the module
    // stays loadable by node's type-stripping test runner
    actinCount;
    membraneCount;
    membraneRestLength;
    run;
    wellMixed;
    constructor(actinCount, membraneCount, membraneRestLength, run, wellMixed = false) {
        this.actinCount = actinCount;
        this.membraneCount = membraneCount;
        this.membraneRestLength = membraneRestLength;
        this.run = run;
        this.wellMixed = wellMixed;
    }
    reset() {
        this.lastCounters = null;
        this.lastStep = 0;
    }
    // Rest length and counts can differ per cell and change at run time; the
    // per-step counter history is deliberately preserved.
    configure(actinCount, membraneCount, membraneRestLength) {
        this.actinCount = actinCount;
        this.membraneCount = membraneCount;
        this.membraneRestLength = membraneRestLength;
    }
    analyze(actin, membraneData, counterData, frame, step, equilibriumLineDistance, verification = false) {
        const previousCounters = this.lastCounters, previousStep = this.lastStep;
        const words = new Uint32Array(actin);
        const floats = new Float32Array(words.buffer);
        const counters = Array.from(new Uint32Array(counterData));
        const membrane = new Float32Array(membraneData);
        const cell = this.cellShape(membrane);
        const stats = this.compute(words, floats, counters, frame, step, equilibriumLineDistance, cell);
        // fusion/scission can re-link the membrane into several loops, so every
        // polygon predicate follows tail links instead of index order
        const inside = (0,_occupancy__WEBPACK_IMPORTED_MODULE_0__.polygonOccupancy)(membrane, SEGMENT_WORDS, this.wellMixed, { links: true });
        const crossing = this.wellMixed ? (0,_occupancy__WEBPACK_IMPORTED_MODULE_0__.polygonBondCrossing)(membrane, SEGMENT_WORDS, { links: true }) : null;
        for (let i = 0; i < this.actinCount; i++) {
            const disconnected = words[i * SEGMENT_WORDS + TAIL] === i && words[i * SEGMENT_WORDS + HEAD] === i;
            if (this.wellMixed && disconnected)
                continue; // reservoir entries have no spatial coordinates
            const tail = words[i * SEGMENT_WORDS + TAIL];
            if (crossing &&
                tail !== i &&
                crossing(floats[i * SEGMENT_WORDS + 2], floats[i * SEGMENT_WORDS + 3], floats[tail * SEGMENT_WORDS + 2], floats[tail * SEGMENT_WORDS + 3]))
                stats.crossingFilamentBonds++;
            if (!inside(floats[i * SEGMENT_WORDS + 2], floats[i * SEGMENT_WORDS + 3]))
                continue;
            if (words[i * SEGMENT_WORDS + TAIL] === i && words[i * SEGMENT_WORDS + HEAD] === i)
                stats.insideMonomerBeads++;
            else
                stats.insidePolymerBeads++;
        }
        stats.gActinConcentration = this.wellMixed ? stats.gActinAmount / ((cell.area * (this.membraneCount * this.membraneRestLength) ** 2) / (4 * Math.PI)) : 0;
        stats.diagnosticKind = verification ? "contact-recheck" : "simulation";
        if (verification) {
            this.lastCounters = previousCounters;
            this.lastStep = previousStep;
        }
        return stats;
    }
    // Membrane edges follow the runtime tail links: after fusion/scission the
    // same buffer holds one outer loop plus inner loops of opposite winding, so
    // the signed shoelace sum over all link edges is the cytoplasm area (outer
    // minus inner) and the centroid is the cytoplasm centroid. The legacy fields
    // frontX, rearX, length, frontSpacing and rearSpacing stay index-based.
    cellShape(floats) {
        const n = this.membraneCount;
        const words = new Uint32Array(floats.buffer, floats.byteOffset, floats.length);
        const x = (i) => floats[i * SEGMENT_WORDS + 2];
        const y = (i) => floats[i * SEGMENT_WORDS + 3];
        const restArea = (n * this.membraneRestLength) ** 2 / (4 * Math.PI);
        let left = Infinity;
        let right = -Infinity;
        let top = Infinity;
        let bottom = -Infinity;
        // area-weighted centroid (shoelace) over all link edges
        let area = 0;
        let cx = 0;
        let cy = 0;
        for (let i = 0; i < n; i++) {
            left = Math.min(left, x(i));
            right = Math.max(right, x(i));
            top = Math.min(top, y(i));
            bottom = Math.max(bottom, y(i));
            const tail = words[i * SEGMENT_WORDS + TAIL];
            if (tail === i || tail >= n)
                continue; // free vertex or dead link: no edge
            const cross = x(i) * y(tail) - x(tail) * y(i);
            area += cross / 2;
            cx += (x(i) + x(tail)) * cross;
            cy += (y(i) + y(tail)) * cross;
        }
        const topology = (0,_occupancy__WEBPACK_IMPORTED_MODULE_0__.polygonLoops)(floats, SEGMENT_WORDS, n);
        const loopAreas = topology.loopAreas.map((loop) => ({ vertices: loop.vertices, area: loop.area / restArea }));
        const rear = n >> 1;
        const quarterSpacing = (center) => {
            let sum = 0;
            for (let k = -(n >> 3); k < n >> 3; k++) {
                const i = (center + k + n) % n;
                const j = (i + 1) % n;
                sum += Math.hypot(x(j) - x(i), y(j) - y(i));
            }
            return sum / (n >> 2) / this.membraneRestLength;
        };
        return {
            left,
            right,
            top,
            bottom,
            frontX: x(0),
            rearX: x(rear),
            centroidX: cx / (6 * area),
            centroidY: cy / (6 * area),
            length: Math.hypot(x(0) - x(rear), y(0) - y(rear)),
            area: Math.abs(area) / restArea,
            frontSpacing: quarterSpacing(0),
            rearSpacing: quarterSpacing(rear),
            loops: topology.loops,
            membraneBrokenLinks: topology.brokenLinks,
            loopAreas,
        };
    }
    compute(words, floats, counters, frame, step, restLength, cell) {
        const n = this.actinCount;
        const visited = new Uint8Array(n);
        const lengths = [];
        let monomers = 0;
        let brokenLinks = 0;
        let cycles = 0;
        let branches = 0;
        let posteriorPolymerBeads = 0;
        let ageSum = 0, maxAge = 0;
        const bondLengths = [];
        const bendAngles = [];
        for (let i = 0; i < n; i++) {
            const tail = words[i * SEGMENT_WORDS + TAIL];
            const head = words[i * SEGMENT_WORDS + HEAD];
            if (tail === i && head === i) {
                monomers++;
                continue;
            }
            const age = floats[i * SEGMENT_WORDS + 9];
            ageSum += age;
            maxAge = Math.max(maxAge, age);
            if (floats[i * SEGMENT_WORDS + 2] < (cell.frontX + cell.rearX) / 2)
                posteriorPolymerBeads++;
            if (head !== i && words[head * SEGMENT_WORDS + TAIL] !== i) {
                brokenLinks++;
            }
            // a branch root's tail is its mother, whose head points elsewhere along the mother filament
            const isBranchRoot = tail !== i && words[tail * SEGMENT_WORDS + HEAD] !== i;
            if (tail !== i && !isBranchRoot) {
                continue;
            }
            branches += isBranchRoot ? 1 : 0;
            // a minus end or branch root: walk to the plus end
            let length = 1;
            let current = i;
            let prevDx = 0;
            let prevDy = 0;
            visited[i] = 1;
            while (true) {
                const next = words[current * SEGMENT_WORDS + HEAD];
                if (next === current)
                    break;
                if (visited[next]) {
                    cycles++;
                    break;
                }
                const dx = floats[next * SEGMENT_WORDS + 2] - floats[current * SEGMENT_WORDS + 2];
                const dy = floats[next * SEGMENT_WORDS + 3] - floats[current * SEGMENT_WORDS + 3];
                bondLengths.push(Math.hypot(dx, dy));
                if (length > 1) {
                    bendAngles.push((Math.abs(Math.atan2(prevDx * dy - prevDy * dx, prevDx * dx + prevDy * dy)) * 180) / Math.PI);
                }
                prevDx = dx;
                prevDy = dy;
                visited[next] = 1;
                current = next;
                length++;
            }
            lengths.push(length);
        }
        lengths.sort((a, b) => a - b);
        const inPolymer = lengths.reduce((sum, l) => sum + l, 0);
        const histogram = new Array(HISTOGRAM_EDGES.length + 1).fill(0);
        for (const l of lengths) {
            const bin = HISTOGRAM_EDGES.findIndex((edge) => l <= edge);
            histogram[bin === -1 ? HISTOGRAM_EDGES.length : bin]++;
        }
        const steps = Math.max(1, step - this.lastStep);
        const perStep = Object.fromEntries(TELEMETRY_COUNTERS.map((name, k) => [name, this.lastCounters ? (counters[k] - this.lastCounters[k]) / steps : 0]));
        this.lastCounters = counters;
        this.lastStep = step;
        const quantile = (q) => (lengths.length ? lengths[Math.min(lengths.length - 1, Math.floor(q * lengths.length))] : 0);
        return {
            run: this.run,
            frame,
            step,
            actinCount: n,
            monomers,
            filaments: lengths.length,
            branches,
            inPolymer,
            posteriorPolymerBeads,
            insidePolymerBeads: 0,
            insideMonomerBeads: 0,
            gActinMode: this.wellMixed ? "well-mixed" : "particles",
            gActinAmount: monomers,
            gActinConcentration: 0,
            actinBalanceError: monomers + inPolymer - n,
            crossingFilamentBonds: 0,
            meanPolymerAge: n > monomers ? ageSum / (n - monomers) : 0,
            maxPolymerAge: maxAge,
            meanLength: lengths.length ? inPolymer / lengths.length : 0,
            medianLength: quantile(0.5),
            p90Length: quantile(0.9),
            maxLength: lengths.length ? lengths[lengths.length - 1] : 0,
            histogram,
            medianBondLength: bondLengths.length ? bondLengths.sort((a, b) => a - b)[bondLengths.length >> 1] / restLength : 0,
            medianBendAngle: bendAngles.length ? bendAngles.sort((a, b) => a - b)[bendAngles.length >> 1] : 0,
            brokenLinks,
            cycles,
            perStep,
            cell,
        };
    }
}


/***/ }),

/***/ "./src/telemetry.ts":
/*!**************************!*\
  !*** ./src/telemetry.ts ***!
  \**************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ActinTelemetry: () => (/* binding */ ActinTelemetry),
/* harmony export */   TELEMETRY_COUNTERS: () => (/* reexport safe */ _telemetry_analysis__WEBPACK_IMPORTED_MODULE_0__.TELEMETRY_COUNTERS)
/* harmony export */ });
/* harmony import */ var _telemetry_analysis__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./telemetry-analysis */ "./src/telemetry-analysis.ts");


// One in-flight readback/worker job. Every forced assay checkpoint waits for a
// fresh full analysis; interactive requests coalesce while the worker is busy.
class ActinTelemetry {
    device;
    actinBuffer;
    membraneBuffer;
    run;
    intervalFrames;
    wellMixed;
    counterBuffer;
    actinStaging;
    counterStaging;
    membraneStaging;
    pending = null;
    worker = new Worker(new URL(/* worker import */ __webpack_require__.p + __webpack_require__.u(0), __webpack_require__.b), { type: undefined });
    job = null;
    workerFailure = null;
    nextId = 0;
    display;
    summary;
    postToServer = new URLSearchParams(location.search).get("telemetry") === "1";
    history = [];
    onSample;
    timings = { readbackMs: 0, analysisMs: 0, workerRoundTripMs: 0, totalMs: 0, coalescedAutomaticSamples: 0 };
    constructor(device, actinBuffer, actinCount, membraneBuffer, membraneCount, membraneRestLength, run, intervalFrames = 30, wellMixed = false) {
        this.device = device;
        this.actinBuffer = actinBuffer;
        this.membraneBuffer = membraneBuffer;
        this.run = run;
        this.intervalFrames = intervalFrames;
        this.wellMixed = wellMixed;
        this.counterBuffer = device.createBuffer({
            label: "Telemetry counters",
            size: 4 * _telemetry_analysis__WEBPACK_IMPORTED_MODULE_0__.TELEMETRY_COUNTERS.length,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
        });
        const staging = (size) => device.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        this.actinStaging = staging(actinBuffer.size);
        this.counterStaging = staging(this.counterBuffer.size);
        this.membraneStaging = staging(membraneBuffer.size);
        this.worker.onmessage = ({ data }) => {
            const job = this.job;
            if (!job || job.id !== data.id)
                return;
            this.job = null;
            if (data.error)
                job.reject(new Error(data.error));
            else
                job.resolve(data);
        };
        this.worker.onerror = (event) => {
            this.workerFailure = new Error(`Diagnostic worker: ${event.message}`);
            this.job?.reject(this.workerFailure);
            this.job = null;
        };
        this.worker.postMessage({ type: "init", config: [actinCount, membraneCount, membraneRestLength, run, wellMixed] });
        const details = Object.assign(document.createElement("details"), { id: "diagnostics" });
        Object.assign(details.style, {
            position: "fixed",
            left: "10px",
            bottom: "10px",
            padding: "6px",
            color: "white",
            font: "11px monospace",
            background: "rgba(0,0,0,.8)",
            zIndex: "1000",
            maxWidth: "calc(100vw - 32px)",
        });
        this.summary = document.createElement("summary");
        this.summary.textContent = "Full numerical diagnostics · worker";
        this.display = Object.assign(document.createElement("pre"), { id: "actinTelemetry" });
        Object.assign(this.display.style, { maxHeight: "220px", overflow: "auto", margin: "6px 0 0" });
        details.append(this.summary, this.display);
        document.body.append(details);
        window.actinTelemetry = this;
        window.addEventListener("pagehide", (event) => {
            if (!event.persisted)
                this.worker.terminate();
        });
    }
    reset() {
        this.device.queue.writeBuffer(this.counterBuffer, 0, new Uint32Array(_telemetry_analysis__WEBPACK_IMPORTED_MODULE_0__.TELEMETRY_COUNTERS.length));
        this.worker.postMessage({ type: "reset" });
        this.history.length = 0;
    }
    async update(frame, step, rest, force = false, verification = false) {
        if (!force && frame % this.intervalFrames !== 0)
            return;
        if (this.pending) {
            if (!force) {
                this.timings.coalescedAutomaticSamples++;
                return;
            }
            await this.pending; // never return an old snapshot for an exact-step assay
        }
        if (this.workerFailure)
            throw this.workerFailure;
        const promise = this.capture(frame, step, rest, verification);
        this.pending = promise;
        try {
            await promise;
        }
        finally {
            if (this.pending === promise)
                this.pending = null;
        }
    }
    async capture(frame, step, rest, verification = false) {
        const start = performance.now();
        const encoder = this.device.createCommandEncoder();
        encoder.copyBufferToBuffer(this.actinBuffer, 0, this.actinStaging, 0, this.actinStaging.size);
        encoder.copyBufferToBuffer(this.counterBuffer, 0, this.counterStaging, 0, this.counterStaging.size);
        encoder.copyBufferToBuffer(this.membraneBuffer, 0, this.membraneStaging, 0, this.membraneStaging.size);
        this.device.queue.submit([encoder.finish()]);
        const stages = [this.actinStaging, this.membraneStaging, this.counterStaging];
        let copies;
        try {
            const mapped = await Promise.allSettled(stages.map((buffer) => buffer.mapAsync(GPUMapMode.READ)));
            const failed = mapped.find((result) => result.status === "rejected");
            if (failed?.status === "rejected")
                throw failed.reason;
            copies = stages.map((buffer) => buffer.getMappedRange().slice(0));
        }
        finally {
            for (const buffer of stages)
                if (buffer.mapState === "mapped")
                    buffer.unmap();
        }
        this.timings.readbackMs = performance.now() - start;
        const workerStart = performance.now(), id = ++this.nextId;
        const result = await new Promise((resolve, reject) => {
            this.job = { id, resolve, reject };
            this.worker.postMessage({ type: "analyze", id, actin: copies[0], membrane: copies[1], counters: copies[2], frame, step, rest, verification }, copies);
        });
        this.timings.workerRoundTripMs = performance.now() - workerStart;
        this.timings.analysisMs = result.analysisMs;
        this.timings.totalMs = performance.now() - start;
        const s = result.stats;
        this.history.push(s);
        if (this.history.length > 1024)
            this.history.shift();
        this.show(s);
        this.onSample?.(s);
        if (this.postToServer)
            fetch("/__telemetry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) }).then((r) => (this.postToServer = r.ok), () => (this.postToServer = false));
    }
    show(s) {
        const c = s.cell, r = s.perStep;
        this.summary.textContent = `Checked step ${s.step} · mass error ${s.actinBalanceError} · F inside ${s.insidePolymerBeads}/${s.inPolymer} · area ${c.area.toFixed(4)} · worker ${this.timings.analysisMs.toFixed(0)} ms`;
        this.display.textContent = [
            `filaments ${s.filaments} (branches ${s.branches}) · polymer ${((100 * s.inPolymer) / s.actinCount).toFixed(1)}%`,
            `length mean ${s.meanLength.toFixed(1)} median ${s.medianLength} p90 ${s.p90Length} max ${s.maxLength}`,
            `polymer age mean ${s.meanPolymerAge.toFixed(0)} max ${s.maxPolymerAge.toFixed(0)} fixed steps`,
            `hist [2|3-4|5-8|9-16|17-32|33-64|65+] ${s.histogram.join(" ")}`,
            `bond/rest ${s.medianBondLength.toFixed(2)} · bend ${s.medianBendAngle.toFixed(1)}° · broken ${s.brokenLinks} · cycles ${s.cycles}`,
            `events/step ${Object.entries(r)
                .map(([k, v]) => `${k}:${v.toFixed(3)}`)
                .join(" ")}`,
            `x bounds ${c.left.toFixed(1)}–${c.right.toFixed(1)} · material markers ${c.rearX.toFixed(1)}/${c.frontX.toFixed(1)} · centroid ${c.centroidX.toFixed(1)},${c.centroidY.toFixed(1)}`,
            `length ${c.length.toFixed(1)} · area ${c.area.toFixed(6)} · spacing front/rear ${c.frontSpacing.toFixed(2)}/${c.rearSpacing.toFixed(2)}`,
            this.wellMixed
                ? `G pool ${s.gActinAmount} (${s.gActinConcentration.toFixed(3)}/px²) · crossing bonds ${s.crossingFilamentBonds}`
                : `inside: ${s.insidePolymerBeads} F + ${s.insideMonomerBeads} G beads`,
            `legacy marker-x half polymer ${s.posteriorPolymerBeads} · readback ${this.timings.readbackMs.toFixed(1)} ms · worker round trip ${this.timings.workerRoundTripMs.toFixed(1)} ms`,
        ].join("\n");
    }
    snapshot(frame, canvas) {
        const every = Number(new URLSearchParams(location.search).get("snapshotEvery"));
        if (!every || frame % every !== 0)
            return;
        canvas.toBlob((blob) => blob && fetch(`/__snapshot?name=${encodeURIComponent(`${this.run}-${frame}`)}`, { method: "POST", body: blob }));
    }
}


/***/ }),

/***/ "./src/utils.ts":
/*!**********************!*\
  !*** ./src/utils.ts ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   configureCanvas: () => (/* binding */ configureCanvas),
/* harmony export */   createShader: () => (/* binding */ createShader),
/* harmony export */   getRandomValues: () => (/* binding */ getRandomValues),
/* harmony export */   requestDevice: () => (/* binding */ requestDevice),
/* harmony export */   setupInteractions: () => (/* binding */ setupInteractions),
/* harmony export */   setupTextures: () => (/* binding */ setupTextures)
/* harmony export */ });
function throwDetectionError(error) {
    const notice = document.querySelector(".webgpu-not-supported");
    if (notice)
        notice.style.visibility = "visible";
    throw new Error("Could not initialize WebGPU: " + error);
}
async function requestDevice(options = {
    powerPreference: "high-performance",
}, requiredFeatures = [], requiredLimits = {
    maxStorageTexturesPerShaderStage: 8,
}) {
    if (!navigator.gpu)
        throwDetectionError("WebGPU NOT Supported");
    const adapter = await navigator.gpu.requestAdapter(options);
    if (!adapter)
        throwDetectionError("No GPU adapter found");
    const canTimestamp = adapter.features.has("timestamp-query");
    const features = [...requiredFeatures];
    if (canTimestamp) {
        features.push("timestamp-query");
    }
    // Instead of passing a record that might have undefined values, filter them out:
    const limits = Object.fromEntries(Object.entries(requiredLimits).filter(([key, value]) => value !== undefined));
    // Then use the filtered limits object:
    return adapter.requestDevice({
        requiredFeatures: features,
        requiredLimits: limits,
        ...(canTimestamp ? ["timestamp-query"] : []),
    });
}
function configureCanvas(device, id, size = { width: window.innerWidth, height: window.innerHeight }) {
    const canvas = Object.assign(document.createElement("canvas"), size);
    canvas.id = id;
    document.body.appendChild(canvas);
    const context = canvas.getContext("webgpu");
    if (!context)
        throwDetectionError("Canvas does not support WebGPU");
    const format = navigator.gpu.getPreferredCanvasFormat();
    context.configure({
        device: device,
        format: format,
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
        alphaMode: "premultiplied",
    });
    return { canvas: canvas, context: context, format: format, size: size };
}
async function createShader(device, code, includes) {
    // Process the code with imports
    const processedCode = prependIncludes(code, includes);
    const module = device.createShaderModule({ code: processedCode });
    const info = await module.getCompilationInfo();
    if (info.messages.length > 0) {
        for (let message of info.messages) {
            console.warn(`${message.message} 
  at line ${message.lineNum}`);
        }
        throw new Error(`Could not compile shader: ${info.messages.map((m) => `${m.lineNum}:${m.linePos} ${m.message}`).join("; ")}`);
    }
    return module;
}
/**
 * Process import statements in shader code to include the content of referenced modules
 * @param code - The shader code containing import statements
 * @param includes - Optional mapping of module names to their content
 * @returns The processed shader code with imports resolved
 */
function prependIncludes(code, includes) {
    // Extract import statements
    const importRegex = /^#import\s+([a-zA-Z0-9_]+)::([a-zA-Z0-9_]+)/gm;
    const imports = [...code.matchAll(importRegex)];
    // Build a map of imports to their content
    const includesToAdd = {};
    // Process each import
    for (const [fullMatch, namespace, moduleName] of imports) {
        if (namespace === "includes" && includes && moduleName in includes) {
            includesToAdd[fullMatch] = includes[moduleName];
        }
        else {
            console.warn(`Could not resolve import: ${fullMatch}`);
        }
    }
    // Replace import statements with their content
    let processedCode = code;
    for (const [importStatement, content] of Object.entries(includesToAdd)) {
        // Replace the import statement with the content
        processedCode = processedCode.replace(importStatement, content);
    }
    return processedCode;
}
function setupInteractions(device, canvas, texture, size = 10) {
    let uniformBufferData = new Float32Array(4);
    let controlsBufferData = new ArrayBuffer(384);
    var sign = 1;
    let position = { x: 0, y: 0 };
    let velocity = { x: 0, y: 0 };
    uniformBufferData.set([position.x, position.y]);
    if (canvas instanceof HTMLCanvasElement) {
        // disable context menu
        canvas.addEventListener("contextmenu", (event) => {
            event.preventDefault();
        });
        // move events
        ["mousemove", "touchmove"].forEach((type) => {
            canvas.addEventListener(type, (event) => {
                const rect = canvas.getBoundingClientRect();
                let clientX = 0;
                let clientY = 0;
                if (event instanceof MouseEvent) {
                    clientX = event.clientX;
                    clientY = event.clientY;
                }
                else if (event instanceof TouchEvent) {
                    if (event.touches.length === 0)
                        return;
                    clientX = event.touches[0].clientX;
                    clientY = event.touches[0].clientY;
                }
                position.x = clientX - rect.left;
                position.y = clientY - rect.top;
                // Scale from CSS pixels to texture coordinates
                const x = Math.floor((position.x / rect.width) * texture.width);
                const y = Math.floor((position.y / rect.height) * texture.height);
                uniformBufferData.set([x, y]);
            }, { passive: true });
        });
        // zoom events TODO(@gszep) add pinch and scroll for touch devices
        ["wheel"].forEach((type) => {
            canvas.addEventListener(type, (event) => {
                switch (true) {
                    case event instanceof WheelEvent:
                        velocity.x = event.deltaY;
                        velocity.y = event.deltaY;
                        break;
                }
                size += velocity.y;
                uniformBufferData.set([size], 2);
            }, { passive: true });
        });
        // click events TODO(@gszep) implement right click equivalent for touch devices
        ["mousedown", "touchstart"].forEach((type) => {
            canvas.addEventListener(type, (event) => {
                switch (true) {
                    case event instanceof MouseEvent:
                        sign = 1 - event.button;
                        break;
                    case event instanceof TouchEvent:
                        sign = event.touches.length > 1 ? -1 : 1;
                }
                uniformBufferData.set([sign * size], 2);
            }, { passive: true });
        });
        ["mouseup", "touchend"].forEach((type) => {
            canvas.addEventListener(type, (event) => {
                uniformBufferData.set([NaN], 2);
            }, { passive: true });
        });
    }
    const uniformBuffer = device.createBuffer({
        label: "Interaction Buffer",
        size: uniformBufferData.byteLength,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    const controlsBuffer = device.createBuffer({
        label: "Controls Buffer",
        size: controlsBufferData.byteLength,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    return {
        interactions: { data: uniformBufferData, buffer: uniformBuffer },
        controls: { data: controlsBufferData, buffer: controlsBuffer },
        type: "uniform",
    };
}
function setupTextures(device, bindings, data, size, format) {
    const textures = {};
    const bindingLayout = {};
    const depthOrArrayLayers = size.depthOrArrayLayers || {};
    const DEFAULT_FORMAT = "r32float";
    bindings.forEach((key) => {
        textures[key] = device.createTexture({
            usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC,
            format: format && key in format ? format[key] : DEFAULT_FORMAT,
            size: {
                width: size.width,
                height: size.height,
                depthOrArrayLayers: key in depthOrArrayLayers ? depthOrArrayLayers[key] : 1,
            },
        });
    });
    Object.keys(textures).forEach((key) => {
        const layers = key in depthOrArrayLayers ? depthOrArrayLayers[key] : 1;
        bindingLayout[key] = {
            format: format && key in format ? format[key] : DEFAULT_FORMAT,
            access: "read-write",
            viewDimension: layers > 1 ? "2d-array" : "2d",
        };
        const array = key in data ? new Float32Array(flatten(data[key])) : new Float32Array(size.width * size.height * layers);
        const channels = channelCount(bindingLayout[key].format);
        device.queue.writeTexture({ texture: textures[key] }, 
        /*data=*/ array, 
        /*dataLayout=*/ {
            offset: 0,
            bytesPerRow: size.width * array.BYTES_PER_ELEMENT * channels,
            rowsPerImage: size.height,
        }, 
        /*size=*/ {
            width: size.width,
            height: size.height,
            depthOrArrayLayers: layers,
        });
    });
    let canvasData = new Uint32Array([size.width, size.height, 0, 0, 0, 0]);
    const canvasBuffer = device.createBuffer({
        label: "Canvas Buffer",
        size: canvasData.byteLength,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    device.queue.writeBuffer(canvasBuffer, /*offset=*/ 0, /*data=*/ canvasData);
    return {
        canvas: {
            buffer: canvasBuffer,
            data: canvasData,
            type: "uniform",
        },
        textures: textures,
        bindingLayout: bindingLayout,
        size: size,
    };
}
function channelCount(format) {
    if (format.includes("rgba")) {
        return 4;
    }
    else if (format.includes("rgb")) {
        return 3;
    }
    else if (format.includes("rg")) {
        return 2;
    }
    else if (format.includes("r")) {
        return 1;
    }
    else {
        throw new Error("Invalid format: " + format);
    }
}
function flatten(nestedArray) {
    const flattened = [];
    for (let k = 0; k < nestedArray[0][0].length; k++) {
        for (let i = 0; i < nestedArray.length; i++) {
            for (let j = 0; j < nestedArray[0].length; j++) {
                flattened.push(nestedArray[i][j][k]);
            }
        }
    }
    return flattened;
}
function zeros(height, width, layers = 1) {
    const zeroArray = [];
    for (let i = 0; i < height; i++) {
        const row = [];
        for (let j = 0; j < width; j++) {
            const layer = [];
            for (let k = 0; k < layers; k++) {
                layer.push(0);
            }
            row.push(layer);
        }
        zeroArray.push(row);
    }
    return zeroArray;
}
function getRandomValues(length, random) {
    // fast cpu-side random number generation
    const maxChunkLength = 65536 / 4;
    const result = new Uint32Array(4 * length);
    for (let i = 0; i < 4 * length; i += maxChunkLength) {
        const chunkLength = Math.min(maxChunkLength, 4 * length - i);
        if (random) {
            for (let j = i; j < Math.min(i + chunkLength, result.length); j++)
                result[j] = Math.floor(random() * 4294967296);
        }
        else
            crypto.getRandomValues(result.subarray(i, i + chunkLength));
    }
    return result;
}


/***/ })

},
/******/ __webpack_require__ => { // webpackRuntimeModules
/******/ var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
/******/ var __webpack_exports__ = (__webpack_exec__("./src/index.ts"));
/******/ }
]);
//# sourceMappingURL=data:application/json;charset=utf-8;base64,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O0FBQ0E7QUFDQSxZQUFZLFFBQVE7QUFDcEIsY0FBYztBQUNkO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQSxZQUFZLFFBQVE7QUFDcEIsY0FBYztBQUNkO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQSxZQUFZLFNBQVM7QUFDckIsY0FBYztBQUNkO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0EsWUFBWTtBQUNaO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBLGNBQWM7QUFDZDtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0EsWUFBWSxLQUFLO0FBQ2pCLGNBQWM7QUFDZDtBQUNBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQSxjQUFjO0FBQ2Q7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQSxJQUFJOztBQUVKOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBLDhDQUE4QyxFQUFFOztBQUVoRDs7QUFFQSxHQUFHOztBQUVIO0FBQ0E7QUFDQTs7QUFFQSxHQUFHOztBQUVIOztBQUVBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQSxFQUFFO0FBQ0Y7O0FBRUE7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7QUFDQTtBQUNBOztBQUVBLEVBQUU7QUFDRixnQkFBZ0IsU0FBUzs7QUFFekI7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBO0FBQ0E7O0FBRUE7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTs7QUFFQTtBQUNBO0FBQ0EsSUFBSTs7QUFFSjtBQUNBO0FBQ0EsSUFBSTs7QUFFSjtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0EsSUFBSTs7QUFFSjtBQUNBO0FBQ0E7QUFDQSxJQUFJOztBQUVKO0FBQ0E7QUFDQTtBQUNBO0FBQ0EsSUFBSTs7QUFFSjs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBOztBQUVBLElBQUk7O0FBRUo7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQSxJQUFJOztBQUVKO0FBQ0EsdURBQXVELElBQUksZ0JBQWdCOztBQUUzRTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7QUFDQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBOztBQUVBLE1BQU07O0FBRU47O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBLE1BQU07QUFDTjtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQSxvREFBb0QsaUJBQWlCO0FBQ3JFO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTs7QUFFQTtBQUNBOztBQUVBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBLEtBQUs7O0FBRUw7QUFDQTs7QUFFQTs7QUFFQSx3REFBd0QsaUJBQWlCO0FBQ3pFOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7O0FBRUE7O0FBRUE7QUFDQTs7QUFFQSxNQUFNOztBQUVOO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQSxLQUFLOztBQUVMO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7QUFDQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBO0FBQ0EsK0RBQStELGlCQUFpQjtBQUNoRixxREFBcUQsaUJBQWlCOztBQUV0RTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0EsNkNBQTZDLEtBQUs7QUFDbEQ7O0FBRUE7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBLFFBQVEsaUJBQWlCOztBQUV6QjtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQSxJQUFJO0FBQ0o7QUFDQTs7QUFFQTs7QUFFQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBLElBQUk7QUFDSjtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7O0FBRUE7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQSxJQUFJOztBQUVKO0FBQ0E7QUFDQSxJQUFJOztBQUVKO0FBQ0E7QUFDQSxJQUFJOztBQUVKO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTs7QUFFQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBLElBQUk7O0FBRUo7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBLElBQUk7O0FBRUo7QUFDQTtBQUNBO0FBQ0E7QUFDQSxJQUFJOztBQUVKO0FBQ0E7QUFDQSxJQUFJOztBQUVKOztBQUVBOztBQUVBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBOztBQUVBOztBQUVBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0EsdUNBQXVDLGNBQWM7QUFDckQsQ0FBQzs7QUFFRDtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQSxHQUFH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QUFHLE9BQU8sQ0FBQyxNQUFNLENBQUMsR0FBRyxNQUFNLENBQUMsUUFBUSxDQUFDO1lBQ2xELE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDNUIsTUFBTSxDQUFDLEdBQUcsT0FBTyxDQUFDLElBQUksQ0FBQyxFQUNyQixDQUFDLEdBQUcsT0FBTyxDQUFDLENBQUMsSUFBSSxHQUFHLENBQUMsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUMzQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLEVBQUUsR0FBRyxJQUFJLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxFQUFFLEdBQUcsSUFBSSxDQUFDLENBQUMsQ0FBQztZQUNuRixFQUFFLENBQUMsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUNmLEVBQUUsQ0FBQyxDQUFDLEdBQUcsRUFBRSxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLE1BQU0sQ0FBQyxRQUFRLENBQUM7WUFDM0MsRUFBRSxDQUFDLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDLFFBQVEsR0FBRyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsUUFBUSxDQUFDO1lBQzdELEVBQUUsQ0FBQyxDQUFDLEdBQUcsRUFBRSxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUN0QixFQUFFLENBQUMsQ0FBQyxHQUFHLEVBQUUsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FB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LEVBQUUsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQzlJLElBQUksS0FBSyxHQUFHLElBQUksV0FBVyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7SUFDakQsTUFBTSxDQUNKLDREQUE0RCxFQUM1RCxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUNaLEtBQUssQ0FBQyxFQUFFLENBQUMsS0FBSyxDQUFDO1FBQ2YsS0FBSyxDQUFDLElBQUksQ0FBQyxFQUFFLE1BQU0sRUFBRSxNQUFNLENBQUMsS0FBSyxHQUFHLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLEtBQUssQ0FBQyxDQUFDLEdBQUcsRUFBRSxHQUFHLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUM3SCxDQUFDO0lBQ0YsTUFBTSxHQUFHLE1BQU0sR0FBRyxDQUNoQjtRQUNFLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNOLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNOLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNOLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNOLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNOLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztLQUNQLEVBQ0Q7UUFDRSxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDTixDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7S0FDUCxDQUNGLENBQUM7SUFDRixNQUFNLEdBQUcsNERBQWdCLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxFQUFFLEVBQUUsSUFBSSxDQUFDLENBQUM7SUFDckQsTUFBTSxRQUFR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QyxRQUFRLEVBQUUsMEJBQTBCLENBQUMsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsQ0FBQyxJQUFJLENBQUMsNEJBQTRCLENBQUMsQ0FBQztRQUNqSCxHQUFHLENBQUMsR0FBRyxDQUFDLFFBQVEsRUFBRSx1QkFBdUIsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLHdCQUF3QixDQUFDLENBQUMsTUFBTSxFQUFFLENBQUM7UUFDckcsR0FBRyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEVBQUUsb0JBQW9CLENBQUMsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxxQkFBcUIsQ0FBQyxDQUFDO1FBQ3RGLEdBQUcsQ0FBQyxHQUFHLENBQUMsUUFBUSxFQUFFLHlCQUF5QixDQUFDLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUMsSUFBSSxDQUFDLDJCQUEyQixDQUFDLENBQUM7UUFDL0csR0FBRyxDQUFDLEdBQUcsQ0FBQyxRQUFRLEVBQUUsbUJBQW1CLENBQUMsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsQ0FBQyxJQUFJLENBQUMsb0JBQW9CLENBQUMsQ0FBQztRQUNoRyxHQUFHLENBQUMsR0FBRyxDQUFDLFFBQVEsRUFBRSxxQkFBcUIsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDLElBQUksQ0FBQyxzQkFBc0IsQ0FBQyxDQUFDO1FBQ3RHLEdBQUcsQ0FBQyxHQUFHLENBQUMsUUFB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LGNBQWM7UUFDWixJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTztZQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxHQUFHLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztRQUMxRCxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxJQUFJLENBQUMsWUFBWSxDQUFDLENBQUM7SUFDdEUsQ0FBQztJQUNPLFdBQVc7UUFDakIsTUFBTSxFQUFDLEtBQUssRUFBQyxNQUFNLEVBQUMsR0FBQyxJQUFJLENBQUMsWUFBWSxFQUFFLENBQUM7UUFDekMsT0FBTyxFQUFFLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxHQUFHLElBQUksQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsS0FBSyxFQUFFLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxHQUFHLElBQUksQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsTUFBTSxFQUFFLENBQUM7SUFDNUcsQ0FBQztJQUNPLFdBQVc7UUFDakIsTUFBTSxFQUFDLEtBQUssRUFBQyxNQUFNLEVBQUMsR0FBQyxJQUFJLENBQUMsWUFBWSxFQUFFLENBQUM7UUFDekMsT0FBTyxFQUFFLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLEdBQUcsS0FBSyxFQUFFLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBTSxDQUFDLEdBQUcsTUFBTSxFQUFFLENBQUM7SUFDaEgsQ0FBQztJQUNELGFBQWEsQ0FBQyxDQUFTLEVBQUUsQ0FBUztRQUNoQyxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxJQUFJO1lBQUUsT0FBTyxFQUFFLENBQUMsRUFBRSxDQUFDLEVBQUUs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QztRQUNoRSxDQUFDO1FBQ0QsTUFBTSxRQUFRLEdBQUcsSUFBSSxXQUFXLENBQUMsRUFBRSxDQUFDLEVBQ2xDLENBQUMsR0FBRyxJQUFJLFlBQVksQ0FBQyxRQUFRLENBQUMsRUFDOUIsQ0FBQyxHQUFHLElBQUksV0FBVyxDQUFDLFFBQVEsQ0FBQyxDQUFDO1FBQ2hDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7UUFDdEQsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDO1FBQ3RCLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU0sRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ25GLE1BQU0sS0FBSyxHQUFHLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQztRQUNqQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxLQUFLLENBQUMsQ0FBQyxFQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsS0FBSyxFQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDeEcsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxHQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDO1FBQUEsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxHQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDO1FBQ2hELENBQUMsQ0FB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Q0FBQyxDQUFDLEdBQUcsSUFBSSxDQUFDLEVBQUUsR0FBRyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsUUFBUSxDQUFDO1lBQ2xELENBQUMsQ0FBQyxDQUFDLEdBQUcsRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQ2QsQ0FBQyxDQUFDLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDLFFBQVEsQ0FBQztZQUMxQyxDQUFDLENBQUMsQ0FBQyxHQUFHLEVBQUUsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsUUFBUSxHQUFHLENBQUMsQ0FBQyxHQUFHLE1BQU0sQ0FBQyxRQUFRLENBQUM7WUFDNUQsQ0FBQyxDQUFDLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxHQUFHLEtBQUssR0FBRyxFQUFFLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUNsRCxDQUFDLENBQUMsQ0FBQyxHQUFHLEVBQUUsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDMUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3BCLENBQUM7UUFDRCxJQUFJLFNBQVMsRUFBRSxDQUFDO1lBQ2QsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLEVBQUUsQ0FBQztZQUNWLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxFQUFFLENBQUM7UUFDWixDQUFDO1FBQ0QsTUFBTSxDQUFDLEtBQUssQ0FBQyxXQUFXLENBQUMsT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUM7SUFDdEQsQ0FBQztJQUNELFNBQVMsU0FBUyxDQUFDLEdBQVcsRUFBRSxTQUFTLEdBQUcsQ0FBQyxFQUFFLEVBQUUsRUFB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S0FBSyxHQUFDLEdBQUUsRUFBRSxHQUFDLFFBQVEsQ0FBQyxJQUFJLEVBQUMsRUFBRSxDQUFDLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQyxTQUFRLENBQUMsSUFBSSxFQUFDLEVBQUUsQ0FBQyxNQUFNLEVBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUSxDQUFDLElBQUksRUFBQyxFQUFFLENBQUMsYUFBYSxFQUFDLE1BQU0sQ0FBQyxRQUFRLENBQUMsQ0FBQyxTQUFRLENBQUMsSUFBSSxFQUFDLEVBQUUsQ0FBQyxNQUFNLEVBQUMsQ0FBQyxDQUFDLENBQUMsRUFBQyxDQUFDO0lBQ3JKLElBQUksRUFBRSxDQUFDO0lBQUEsS0FBSyxFQUFFLENBQUM7SUFDZiw0RUFBNEU7SUFDNUUsMkVBQTJFO0lBQzNFLEtBQUksSUFBSSxTQUFTLEdBQUMsQ0FBQyxFQUFDLFNBQVMsR0FBQyxDQUFDLEVBQUMsU0FBUyxFQUFFLEVBQUMsQ0FBQztRQUMzQyxRQUFRLENBQUMsSUFBSSxFQUFDLEVBQUUsQ0FBQyxNQUFNLEVBQUMsQ0FBQyxDQUFDLENBQUM7UUFBQSxRQUFRLENBQUMsSUFBSSxFQUFDLEVBQUUsQ0FBQyxLQUFLLEVBQUMsQ0FBQyxDQUFDLENBQUM7UUFBQSxRQUFRLENBQUMsSUFBSSxFQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUMsQ0FBQyxDQUFDLENBQUM7UUFBQSxRQUFRLENBQUMsSUFBSSxFQUFDLEVBQUUsQ0FBQyxLQUFLLEVBQUMsQ0FBQyxDQUFDLENBQUM7UUFDNUcsSUFBSSxFQUFFLENBQUM7UUFBQSxLQUFLLEVBQUUsQ0FBQztJQUNqQixDQUFDO0lBQ0QsS0FBSSxJQUFJLE9BQU8sR0FBQyxDQUFDLEVBQUMsT0FBTyxHQUFDLENBQUMsRUFBQyxPQUFPLEVBQUUsRUFBQyxDQUFDO1FBQ3JDLFFBQVEsQ0FBQyxJQUFJLEVBQUMsRUFBRSxDQUFDLFNBQVMsRUFBQyxDQUFDLENBQUMsQ0FBQztRQUFBLElBQUksRUFBRSxDQUFDO1FBQUEsS0FBSyxFQUFFLENBQUM7SUFDL0MsQ0FBQztJQUNELFFBQVEsQ0FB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QUUsQ0FBQztRQUNwRCxNQUFNLFdBQVcsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLGNBQWMsRUFBRSxDQUFDLEdBQUcsTUFBTSxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQzdELElBQUksTUFBTSxFQUFFLENBQUM7WUFDWCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsV0FBVyxFQUFFLE1BQU0sQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDLEVBQUU7Z0JBQUUsTUFBTSxDQUFDLENBQUMsQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxFQUFFLEdBQUcsVUFBVSxDQUFDLENBQUM7UUFDbkgsQ0FBQzs7WUFBTSxNQUFNLENBQUMsZUFBZSxDQUFDLE1BQU0sQ0FBQyxRQUFRLENBQUMsQ0FBQyxFQUFFLENBQUMsR0FBRyxXQUFXLENBQUMsQ0FBQyxDQUFDO0lBQ3JFLENBQUM7SUFDRCxPQUFPLE1BQU0sQ0FBQztBQUNoQixDQUFDIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vd2ViZ3B1X2NvbGxhYl9zdHJpbmdlZF9lbnRpdGllcy8uLi8uLi9yZXBvcy9jZWxsLXdob2xlLWJlaGF2aW91ci9ub2RlX21vZHVsZXMvbGlsLWd1aS9kaXN0L2xpbC1ndWkuZXNtLmpzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvY29udGFjdC1yZWNvdmVyeS50cyIsIndlYnBhY2s6Ly93ZWJncHVfY29sbGFiX3N0cmluZ2VkX2VudGl0aWVzLy4vc3JjL2VuY2xvc3VyZS10ZXN0LnRzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvaW5kZXgudHMiLCJ3ZWJwYWNrOi8vd2ViZ3B1X2NvbGxhYl9zdHJpbmdlZF9lbnRpdGllcy8uL3NyYy9tZWNoYW5pY3MtdGVzdC50cyIsIndlYnBhY2s6Ly93ZWJncHVfY29sbGFiX3N0cmluZ2VkX2VudGl0aWVzLy4vc3JjL29jY3VwYW5jeS50cyIsIndlYnBhY2s6Ly93ZWJncHVfY29sbGFiX3N0cmluZ2VkX2VudGl0aWVzLy4vc3JjL3JhbmRvbS50cyIsIndlYnBhY2s6Ly93ZWJncHVfY29sbGFiX3N0cmluZ2VkX2VudGl0aWVzLy4vc3JjL3JlYWx0aW1lLnRzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvcmVuZGVyLnRzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvcmVuZXdhbC10ZXN0LnRzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvc2ltdWxhdGUudHMiLCJ3ZWJwYWNrOi8vd2ViZ3B1X2NvbGxhYl9zdHJpbmdlZF9lbnRpdGllcy8uL3NyYy9zcHJvdXRzLnRzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvdGVsZW1ldHJ5LWFuYWx5c2lzLnRzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvdGVsZW1ldHJ5LnRzIiwid2VicGFjazovL3dlYmdwdV9jb2xsYWJfc3RyaW5nZWRfZW50aXRpZXMvLi9zcmMvdXRpbHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLyoqXG4gKiBsaWwtZ3VpXG4gKiBodHRwczovL2xpbC1ndWkuZ2VvcmdlYWx3YXlzLmNvbVxuICogQHZlcnNpb24gMC4yMC4wXG4gKiBAYXV0aG9yIEdlb3JnZSBNaWNoYWVsIEJyb3dlclxuICogQGxpY2Vuc2UgTUlUXG4gKi9cblxuLyoqXG4gKiBCYXNlIGNsYXNzIGZvciBhbGwgY29udHJvbGxlcnMuXG4gKi9cbmNsYXNzIENvbnRyb2xsZXIge1xuXG5cdGNvbnN0cnVjdG9yKCBwYXJlbnQsIG9iamVjdCwgcHJvcGVydHksIGNsYXNzTmFtZSwgZWxlbWVudFR5cGUgPSAnZGl2JyApIHtcblxuXHRcdC8qKlxuXHRcdCAqIFRoZSBHVUkgdGhhdCBjb250YWlucyB0aGlzIGNvbnRyb2xsZXIuXG5cdFx0ICogQHR5cGUge0dVSX1cblx0XHQgKi9cblx0XHR0aGlzLnBhcmVudCA9IHBhcmVudDtcblxuXHRcdC8qKlxuXHRcdCAqIFRoZSBvYmplY3QgdGhpcyBjb250cm9sbGVyIHdpbGwgbW9kaWZ5LlxuXHRcdCAqIEB0eXBlIHtvYmplY3R9XG5cdFx0ICovXG5cdFx0dGhpcy5vYmplY3QgPSBvYmplY3Q7XG5cblx0XHQvKipcblx0XHQgKiBUaGUgbmFtZSBvZiB0aGUgcHJvcGVydHkgdG8gY29udHJvbC5cblx0XHQgKiBAdHlwZSB7c3RyaW5nfVxuXHRcdCAqL1xuXHRcdHRoaXMucHJvcGVydHkgPSBwcm9wZXJ0eTtcblxuXHRcdC8qKlxuXHRcdCAqIFVzZWQgdG8gZGV0ZXJtaW5lIGlmIHRoZSBjb250cm9sbGVyIGlzIGRpc2FibGVkLlxuXHRcdCAqIFVzZSBgY29udHJvbGxlci5kaXNhYmxlKCB0cnVlfGZhbHNlIClgIHRvIG1vZGlmeSB0aGlzIHZhbHVlLlxuXHRcdCAqIEB0eXBlIHtib29sZWFufVxuXHRcdCAqL1xuXHRcdHRoaXMuX2Rpc2FibGVkID0gZmFsc2U7XG5cblx0XHQvKipcblx0XHQgKiBVc2VkIHRvIGRldGVybWluZSBpZiB0aGUgQ29udHJvbGxlciBpcyBoaWRkZW4uXG5cdFx0ICogVXNlIGBjb250cm9sbGVyLnNob3coKWAgb3IgYGNvbnRyb2xsZXIuaGlkZSgpYCB0byBjaGFuZ2UgdGhpcy5cblx0XHQgKiBAdHlwZSB7Ym9vbGVhbn1cblx0XHQgKi9cblx0XHR0aGlzLl9oaWRkZW4gPSBmYWxzZTtcblxuXHRcdC8qKlxuXHRcdCAqIFRoZSB2YWx1ZSBvZiBgb2JqZWN0WyBwcm9wZXJ0eSBdYCB3aGVuIHRoZSBjb250cm9sbGVyIHdhcyBjcmVhdGVkLlxuXHRcdCAqIEB0eXBlIHthbnl9XG5cdFx0ICovXG5cdFx0dGhpcy5pbml0aWFsVmFsdWUgPSB0aGlzLmdldFZhbHVlKCk7XG5cblx0XHQvKipcblx0XHQgKiBUaGUgb3V0ZXJtb3N0IGNvbnRhaW5lciBET00gZWxlbWVudCBmb3IgdGhpcyBjb250cm9sbGVyLlxuXHRcdCAqIEB0eXBlIHtIVE1MRWxlbWVudH1cblx0XHQgKi9cblx0XHR0aGlzLmRvbUVsZW1lbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCBlbGVtZW50VHlwZSApO1xuXHRcdHRoaXMuZG9tRWxlbWVudC5jbGFzc0xpc3QuYWRkKCAnY29udHJvbGxlcicgKTtcblx0XHR0aGlzLmRvbUVsZW1lbnQuY2xhc3NMaXN0LmFkZCggY2xhc3NOYW1lICk7XG5cblx0XHQvKipcblx0XHQgKiBUaGUgRE9NIGVsZW1lbnQgdGhhdCBjb250YWlucyB0aGUgY29udHJvbGxlcidzIG5hbWUuXG5cdFx0ICogQHR5cGUge0hUTUxFbGVtZW50fVxuXHRcdCAqL1xuXHRcdHRoaXMuJG5hbWUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCAnZGl2JyApO1xuXHRcdHRoaXMuJG5hbWUuY2xhc3NMaXN0LmFkZCggJ25hbWUnICk7XG5cblx0XHRDb250cm9sbGVyLm5leHROYW1lSUQgPSBDb250cm9sbGVyLm5leHROYW1lSUQgfHwgMDtcblx0XHR0aGlzLiRuYW1lLmlkID0gYGxpbC1ndWktbmFtZS0keysrQ29udHJvbGxlci5uZXh0TmFtZUlEfWA7XG5cblx0XHQvKipcblx0XHQgKiBUaGUgRE9NIGVsZW1lbnQgdGhhdCBjb250YWlucyB0aGUgY29udHJvbGxlcidzIFwid2lkZ2V0XCIgKHdoaWNoIGRpZmZlcnMgYnkgY29udHJvbGxlciB0eXBlKS5cblx0XHQgKiBAdHlwZSB7SFRNTEVsZW1lbnR9XG5cdFx0ICovXG5cdFx0dGhpcy4kd2lkZ2V0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCggJ2RpdicgKTtcblx0XHR0aGlzLiR3aWRnZXQuY2xhc3NMaXN0LmFkZCggJ3dpZGdldCcgKTtcblxuXHRcdC8qKlxuXHRcdCAqIFRoZSBET00gZWxlbWVudCB0aGF0IHJlY2VpdmVzIHRoZSBkaXNhYmxlZCBhdHRyaWJ1dGUgd2hlbiB1c2luZyBkaXNhYmxlKCkuXG5cdFx0ICogQHR5cGUge0hUTUxFbGVtZW50fVxuXHRcdCAqL1xuXHRcdHRoaXMuJGRpc2FibGUgPSB0aGlzLiR3aWRnZXQ7XG5cblx0XHR0aGlzLmRvbUVsZW1lbnQuYXBwZW5kQ2hpbGQoIHRoaXMuJG5hbWUgKTtcblx0XHR0aGlzLmRvbUVsZW1lbnQuYXBwZW5kQ2hpbGQoIHRoaXMuJHdpZGdldCApO1xuXG5cdFx0Ly8gRG9uJ3QgZmlyZSBnbG9iYWwga2V5IGV2ZW50cyB3aGlsZSB0eXBpbmcgaW4gYSBjb250cm9sbGVyXG5cdFx0dGhpcy5kb21FbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIoICdrZXlkb3duJywgZSA9PiBlLnN0b3BQcm9wYWdhdGlvbigpICk7XG5cdFx0dGhpcy5kb21FbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIoICdrZXl1cCcsIGUgPT4gZS5zdG9wUHJvcGFnYXRpb24oKSApO1xuXG5cdFx0dGhpcy5wYXJlbnQuY2hpbGRyZW4ucHVzaCggdGhpcyApO1xuXHRcdHRoaXMucGFyZW50LmNvbnRyb2xsZXJzLnB1c2goIHRoaXMgKTtcblxuXHRcdHRoaXMucGFyZW50LiRjaGlsZHJlbi5hcHBlbmRDaGlsZCggdGhpcy5kb21FbGVtZW50ICk7XG5cblx0XHR0aGlzLl9saXN0ZW5DYWxsYmFjayA9IHRoaXMuX2xpc3RlbkNhbGxiYWNrLmJpbmQoIHRoaXMgKTtcblxuXHRcdHRoaXMubmFtZSggcHJvcGVydHkgKTtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFNldHMgdGhlIG5hbWUgb2YgdGhlIGNvbnRyb2xsZXIgYW5kIGl0cyBsYWJlbCBpbiB0aGUgR1VJLlxuXHQgKiBAcGFyYW0ge3N0cmluZ30gbmFtZVxuXHQgKiBAcmV0dXJucyB7dGhpc31cblx0ICovXG5cdG5hbWUoIG5hbWUgKSB7XG5cdFx0LyoqXG5cdFx0ICogVGhlIGNvbnRyb2xsZXIncyBuYW1lLiBVc2UgYGNvbnRyb2xsZXIubmFtZSggJ05hbWUnIClgIHRvIG1vZGlmeSB0aGlzIHZhbHVlLlxuXHRcdCAqIEB0eXBlIHtzdHJpbmd9XG5cdFx0ICovXG5cdFx0dGhpcy5fbmFtZSA9IG5hbWU7XG5cdFx0dGhpcy4kbmFtZS50ZXh0Q29udGVudCA9IG5hbWU7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxuXHQvKipcblx0ICogUGFzcyBhIGZ1bmN0aW9uIHRvIGJlIGNhbGxlZCB3aGVuZXZlciB0aGUgdmFsdWUgaXMgbW9kaWZpZWQgYnkgdGhpcyBjb250cm9sbGVyLlxuXHQgKiBUaGUgZnVuY3Rpb24gcmVjZWl2ZXMgdGhlIG5ldyB2YWx1ZSBhcyBpdHMgZmlyc3QgcGFyYW1ldGVyLiBUaGUgdmFsdWUgb2YgYHRoaXNgIHdpbGwgYmUgdGhlXG5cdCAqIGNvbnRyb2xsZXIuXG5cdCAqXG5cdCAqIEZvciBmdW5jdGlvbiBjb250cm9sbGVycywgdGhlIGBvbkNoYW5nZWAgY2FsbGJhY2sgd2lsbCBiZSBmaXJlZCBvbiBjbGljaywgYWZ0ZXIgdGhlIGZ1bmN0aW9uXG5cdCAqIGV4ZWN1dGVzLlxuXHQgKiBAcGFyYW0ge0Z1bmN0aW9ufSBjYWxsYmFja1xuXHQgKiBAcmV0dXJucyB7dGhpc31cblx0ICogQGV4YW1wbGVcblx0ICogY29uc3QgY29udHJvbGxlciA9IGd1aS5hZGQoIG9iamVjdCwgJ3Byb3BlcnR5JyApO1xuXHQgKlxuXHQgKiBjb250cm9sbGVyLm9uQ2hhbmdlKCBmdW5jdGlvbiggdiApIHtcblx0ICogXHRjb25zb2xlLmxvZyggJ1RoZSB2YWx1ZSBpcyBub3cgJyArIHYgKTtcblx0ICogXHRjb25zb2xlLmFzc2VydCggdGhpcyA9PT0gY29udHJvbGxlciApO1xuXHQgKiB9ICk7XG5cdCAqL1xuXHRvbkNoYW5nZSggY2FsbGJhY2sgKSB7XG5cdFx0LyoqXG5cdFx0ICogVXNlZCB0byBhY2Nlc3MgdGhlIGZ1bmN0aW9uIGJvdW5kIHRvIGBvbkNoYW5nZWAgZXZlbnRzLiBEb24ndCBtb2RpZnkgdGhpcyB2YWx1ZSBkaXJlY3RseS5cblx0XHQgKiBVc2UgdGhlIGBjb250cm9sbGVyLm9uQ2hhbmdlKCBjYWxsYmFjayApYCBtZXRob2QgaW5zdGVhZC5cblx0XHQgKiBAdHlwZSB7RnVuY3Rpb259XG5cdFx0ICovXG5cdFx0dGhpcy5fb25DaGFuZ2UgPSBjYWxsYmFjaztcblx0XHRyZXR1cm4gdGhpcztcblx0fVxuXG5cdC8qKlxuXHQgKiBDYWxscyB0aGUgb25DaGFuZ2UgbWV0aG9kcyBvZiB0aGlzIGNvbnRyb2xsZXIgYW5kIGl0cyBwYXJlbnQgR1VJLlxuXHQgKiBAcHJvdGVjdGVkXG5cdCAqL1xuXHRfY2FsbE9uQ2hhbmdlKCkge1xuXG5cdFx0dGhpcy5wYXJlbnQuX2NhbGxPbkNoYW5nZSggdGhpcyApO1xuXG5cdFx0aWYgKCB0aGlzLl9vbkNoYW5nZSAhPT0gdW5kZWZpbmVkICkge1xuXHRcdFx0dGhpcy5fb25DaGFuZ2UuY2FsbCggdGhpcywgdGhpcy5nZXRWYWx1ZSgpICk7XG5cdFx0fVxuXG5cdFx0dGhpcy5fY2hhbmdlZCA9IHRydWU7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBQYXNzIGEgZnVuY3Rpb24gdG8gYmUgY2FsbGVkIGFmdGVyIHRoaXMgY29udHJvbGxlciBoYXMgYmVlbiBtb2RpZmllZCBhbmQgbG9zZXMgZm9jdXMuXG5cdCAqIEBwYXJhbSB7RnVuY3Rpb259IGNhbGxiYWNrXG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKiBAZXhhbXBsZVxuXHQgKiBjb25zdCBjb250cm9sbGVyID0gZ3VpLmFkZCggb2JqZWN0LCAncHJvcGVydHknICk7XG5cdCAqXG5cdCAqIGNvbnRyb2xsZXIub25GaW5pc2hDaGFuZ2UoIGZ1bmN0aW9uKCB2ICkge1xuXHQgKiBcdGNvbnNvbGUubG9nKCAnQ2hhbmdlcyBjb21wbGV0ZTogJyArIHYgKTtcblx0ICogXHRjb25zb2xlLmFzc2VydCggdGhpcyA9PT0gY29udHJvbGxlciApO1xuXHQgKiB9ICk7XG5cdCAqL1xuXHRvbkZpbmlzaENoYW5nZSggY2FsbGJhY2sgKSB7XG5cdFx0LyoqXG5cdFx0ICogVXNlZCB0byBhY2Nlc3MgdGhlIGZ1bmN0aW9uIGJvdW5kIHRvIGBvbkZpbmlzaENoYW5nZWAgZXZlbnRzLiBEb24ndCBtb2RpZnkgdGhpcyB2YWx1ZVxuXHRcdCAqIGRpcmVjdGx5LiBVc2UgdGhlIGBjb250cm9sbGVyLm9uRmluaXNoQ2hhbmdlKCBjYWxsYmFjayApYCBtZXRob2QgaW5zdGVhZC5cblx0XHQgKiBAdHlwZSB7RnVuY3Rpb259XG5cdFx0ICovXG5cdFx0dGhpcy5fb25GaW5pc2hDaGFuZ2UgPSBjYWxsYmFjaztcblx0XHRyZXR1cm4gdGhpcztcblx0fVxuXG5cdC8qKlxuXHQgKiBTaG91bGQgYmUgY2FsbGVkIGJ5IENvbnRyb2xsZXIgd2hlbiBpdHMgd2lkZ2V0cyBsb3NlIGZvY3VzLlxuXHQgKiBAcHJvdGVjdGVkXG5cdCAqL1xuXHRfY2FsbE9uRmluaXNoQ2hhbmdlKCkge1xuXG5cdFx0aWYgKCB0aGlzLl9jaGFuZ2VkICkge1xuXG5cdFx0XHR0aGlzLnBhcmVudC5fY2FsbE9uRmluaXNoQ2hhbmdlKCB0aGlzICk7XG5cblx0XHRcdGlmICggdGhpcy5fb25GaW5pc2hDaGFuZ2UgIT09IHVuZGVmaW5lZCApIHtcblx0XHRcdFx0dGhpcy5fb25GaW5pc2hDaGFuZ2UuY2FsbCggdGhpcywgdGhpcy5nZXRWYWx1ZSgpICk7XG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHR0aGlzLl9jaGFuZ2VkID0gZmFsc2U7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBTZXRzIHRoZSBjb250cm9sbGVyIGJhY2sgdG8gaXRzIGluaXRpYWwgdmFsdWUuXG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKi9cblx0cmVzZXQoKSB7XG5cdFx0dGhpcy5zZXRWYWx1ZSggdGhpcy5pbml0aWFsVmFsdWUgKTtcblx0XHR0aGlzLl9jYWxsT25GaW5pc2hDaGFuZ2UoKTtcblx0XHRyZXR1cm4gdGhpcztcblx0fVxuXG5cdC8qKlxuXHQgKiBFbmFibGVzIHRoaXMgY29udHJvbGxlci5cblx0ICogQHBhcmFtIHtib29sZWFufSBlbmFibGVkXG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKiBAZXhhbXBsZVxuXHQgKiBjb250cm9sbGVyLmVuYWJsZSgpO1xuXHQgKiBjb250cm9sbGVyLmVuYWJsZSggZmFsc2UgKTsgLy8gZGlzYWJsZVxuXHQgKiBjb250cm9sbGVyLmVuYWJsZSggY29udHJvbGxlci5fZGlzYWJsZWQgKTsgLy8gdG9nZ2xlXG5cdCAqL1xuXHRlbmFibGUoIGVuYWJsZWQgPSB0cnVlICkge1xuXHRcdHJldHVybiB0aGlzLmRpc2FibGUoICFlbmFibGVkICk7XG5cdH1cblxuXHQvKipcblx0ICogRGlzYWJsZXMgdGhpcyBjb250cm9sbGVyLlxuXHQgKiBAcGFyYW0ge2Jvb2xlYW59IGRpc2FibGVkXG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKiBAZXhhbXBsZVxuXHQgKiBjb250cm9sbGVyLmRpc2FibGUoKTtcblx0ICogY29udHJvbGxlci5kaXNhYmxlKCBmYWxzZSApOyAvLyBlbmFibGVcblx0ICogY29udHJvbGxlci5kaXNhYmxlKCAhY29udHJvbGxlci5fZGlzYWJsZWQgKTsgLy8gdG9nZ2xlXG5cdCAqL1xuXHRkaXNhYmxlKCBkaXNhYmxlZCA9IHRydWUgKSB7XG5cblx0XHRpZiAoIGRpc2FibGVkID09PSB0aGlzLl9kaXNhYmxlZCApIHJldHVybiB0aGlzO1xuXG5cdFx0dGhpcy5fZGlzYWJsZWQgPSBkaXNhYmxlZDtcblxuXHRcdHRoaXMuZG9tRWxlbWVudC5jbGFzc0xpc3QudG9nZ2xlKCAnZGlzYWJsZWQnLCBkaXNhYmxlZCApO1xuXHRcdHRoaXMuJGRpc2FibGUudG9nZ2xlQXR0cmlidXRlKCAnZGlzYWJsZWQnLCBkaXNhYmxlZCApO1xuXG5cdFx0cmV0dXJuIHRoaXM7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBTaG93cyB0aGUgQ29udHJvbGxlciBhZnRlciBpdCdzIGJlZW4gaGlkZGVuLlxuXHQgKiBAcGFyYW0ge2Jvb2xlYW59IHNob3dcblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqIEBleGFtcGxlXG5cdCAqIGNvbnRyb2xsZXIuc2hvdygpO1xuXHQgKiBjb250cm9sbGVyLnNob3coIGZhbHNlICk7IC8vIGhpZGVcblx0ICogY29udHJvbGxlci5zaG93KCBjb250cm9sbGVyLl9oaWRkZW4gKTsgLy8gdG9nZ2xlXG5cdCAqL1xuXHRzaG93KCBzaG93ID0gdHJ1ZSApIHtcblxuXHRcdHRoaXMuX2hpZGRlbiA9ICFzaG93O1xuXG5cdFx0dGhpcy5kb21FbGVtZW50LnN0eWxlLmRpc3BsYXkgPSB0aGlzLl9oaWRkZW4gPyAnbm9uZScgOiAnJztcblxuXHRcdHJldHVybiB0aGlzO1xuXG5cdH1cblxuXHQvKipcblx0ICogSGlkZXMgdGhlIENvbnRyb2xsZXIuXG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKi9cblx0aGlkZSgpIHtcblx0XHRyZXR1cm4gdGhpcy5zaG93KCBmYWxzZSApO1xuXHR9XG5cblx0LyoqXG5cdCAqIENoYW5nZXMgdGhpcyBjb250cm9sbGVyIGludG8gYSBkcm9wZG93biBvZiBvcHRpb25zLlxuXHQgKlxuXHQgKiBDYWxsaW5nIHRoaXMgbWV0aG9kIG9uIGFuIG9wdGlvbiBjb250cm9sbGVyIHdpbGwgc2ltcGx5IHVwZGF0ZSB0aGUgb3B0aW9ucy4gSG93ZXZlciwgaWYgdGhpc1xuXHQgKiBjb250cm9sbGVyIHdhcyBub3QgYWxyZWFkeSBhbiBvcHRpb24gY29udHJvbGxlciwgb2xkIHJlZmVyZW5jZXMgdG8gdGhpcyBjb250cm9sbGVyIGFyZVxuXHQgKiBkZXN0cm95ZWQsIGFuZCBhIG5ldyBjb250cm9sbGVyIGlzIGFkZGVkIHRvIHRoZSBlbmQgb2YgdGhlIEdVSS5cblx0ICogQGV4YW1wbGVcblx0ICogLy8gc2FmZSB1c2FnZVxuXHQgKlxuXHQgKiBndWkuYWRkKCBvYmosICdwcm9wMScgKS5vcHRpb25zKCBbICdhJywgJ2InLCAnYycgXSApO1xuXHQgKiBndWkuYWRkKCBvYmosICdwcm9wMicgKS5vcHRpb25zKCB7IEJpZzogMTAsIFNtYWxsOiAxIH0gKTtcblx0ICogZ3VpLmFkZCggb2JqLCAncHJvcDMnICk7XG5cdCAqXG5cdCAqIC8vIGRhbmdlclxuXHQgKlxuXHQgKiBjb25zdCBjdHJsMSA9IGd1aS5hZGQoIG9iaiwgJ3Byb3AxJyApO1xuXHQgKiBndWkuYWRkKCBvYmosICdwcm9wMicgKTtcblx0ICpcblx0ICogLy8gY2FsbGluZyBvcHRpb25zIG91dCBvZiBvcmRlciBhZGRzIGEgbmV3IGNvbnRyb2xsZXIgdG8gdGhlIGVuZC4uLlxuXHQgKiBjb25zdCBjdHJsMiA9IGN0cmwxLm9wdGlvbnMoIFsgJ2EnLCAnYicsICdjJyBdICk7XG5cdCAqXG5cdCAqIC8vIC4uLmFuZCBjdHJsMSBub3cgcmVmZXJlbmNlcyBhIGNvbnRyb2xsZXIgdGhhdCBkb2Vzbid0IGV4aXN0XG5cdCAqIGFzc2VydCggY3RybDIgIT09IGN0cmwxIClcblx0ICogQHBhcmFtIHtvYmplY3R8QXJyYXl9IG9wdGlvbnNcblx0ICogQHJldHVybnMge0NvbnRyb2xsZXJ9XG5cdCAqL1xuXHRvcHRpb25zKCBvcHRpb25zICkge1xuXHRcdGNvbnN0IGNvbnRyb2xsZXIgPSB0aGlzLnBhcmVudC5hZGQoIHRoaXMub2JqZWN0LCB0aGlzLnByb3BlcnR5LCBvcHRpb25zICk7XG5cdFx0Y29udHJvbGxlci5uYW1lKCB0aGlzLl9uYW1lICk7XG5cdFx0dGhpcy5kZXN0cm95KCk7XG5cdFx0cmV0dXJuIGNvbnRyb2xsZXI7XG5cdH1cblxuXHQvKipcblx0ICogU2V0cyB0aGUgbWluaW11bSB2YWx1ZS4gT25seSB3b3JrcyBvbiBudW1iZXIgY29udHJvbGxlcnMuXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBtaW5cblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqL1xuXHRtaW4oIG1pbiApIHtcblx0XHRyZXR1cm4gdGhpcztcblx0fVxuXG5cdC8qKlxuXHQgKiBTZXRzIHRoZSBtYXhpbXVtIHZhbHVlLiBPbmx5IHdvcmtzIG9uIG51bWJlciBjb250cm9sbGVycy5cblx0ICogQHBhcmFtIHtudW1iZXJ9IG1heFxuXHQgKiBAcmV0dXJucyB7dGhpc31cblx0ICovXG5cdG1heCggbWF4ICkge1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0LyoqXG5cdCAqIFZhbHVlcyBzZXQgYnkgdGhpcyBjb250cm9sbGVyIHdpbGwgYmUgcm91bmRlZCB0byBtdWx0aXBsZXMgb2YgYHN0ZXBgLiBPbmx5IHdvcmtzIG9uIG51bWJlclxuXHQgKiBjb250cm9sbGVycy5cblx0ICogQHBhcmFtIHtudW1iZXJ9IHN0ZXBcblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqL1xuXHRzdGVwKCBzdGVwICkge1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0LyoqXG5cdCAqIFJvdW5kcyB0aGUgZGlzcGxheWVkIHZhbHVlIHRvIGEgZml4ZWQgbnVtYmVyIG9mIGRlY2ltYWxzLCB3aXRob3V0IGFmZmVjdGluZyB0aGUgYWN0dWFsIHZhbHVlXG5cdCAqIGxpa2UgYHN0ZXAoKWAuIE9ubHkgd29ya3Mgb24gbnVtYmVyIGNvbnRyb2xsZXJzLlxuXHQgKiBAZXhhbXBsZVxuXHQgKiBndWkuYWRkKCBvYmplY3QsICdwcm9wZXJ0eScgKS5saXN0ZW4oKS5kZWNpbWFscyggNCApO1xuXHQgKiBAcGFyYW0ge251bWJlcn0gZGVjaW1hbHNcblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqL1xuXHRkZWNpbWFscyggZGVjaW1hbHMgKSB7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxuXHQvKipcblx0ICogQ2FsbHMgYHVwZGF0ZURpc3BsYXkoKWAgZXZlcnkgYW5pbWF0aW9uIGZyYW1lLiBQYXNzIGBmYWxzZWAgdG8gc3RvcCBsaXN0ZW5pbmcuXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gbGlzdGVuXG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKi9cblx0bGlzdGVuKCBsaXN0ZW4gPSB0cnVlICkge1xuXG5cdFx0LyoqXG5cdFx0ICogVXNlZCB0byBkZXRlcm1pbmUgaWYgdGhlIGNvbnRyb2xsZXIgaXMgY3VycmVudGx5IGxpc3RlbmluZy4gRG9uJ3QgbW9kaWZ5IHRoaXMgdmFsdWVcblx0XHQgKiBkaXJlY3RseS4gVXNlIHRoZSBgY29udHJvbGxlci5saXN0ZW4oIHRydWV8ZmFsc2UgKWAgbWV0aG9kIGluc3RlYWQuXG5cdFx0ICogQHR5cGUge2Jvb2xlYW59XG5cdFx0ICovXG5cdFx0dGhpcy5fbGlzdGVuaW5nID0gbGlzdGVuO1xuXG5cdFx0aWYgKCB0aGlzLl9saXN0ZW5DYWxsYmFja0lEICE9PSB1bmRlZmluZWQgKSB7XG5cdFx0XHRjYW5jZWxBbmltYXRpb25GcmFtZSggdGhpcy5fbGlzdGVuQ2FsbGJhY2tJRCApO1xuXHRcdFx0dGhpcy5fbGlzdGVuQ2FsbGJhY2tJRCA9IHVuZGVmaW5lZDtcblx0XHR9XG5cblx0XHRpZiAoIHRoaXMuX2xpc3RlbmluZyApIHtcblx0XHRcdHRoaXMuX2xpc3RlbkNhbGxiYWNrKCk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRoaXM7XG5cblx0fVxuXG5cdF9saXN0ZW5DYWxsYmFjaygpIHtcblxuXHRcdHRoaXMuX2xpc3RlbkNhbGxiYWNrSUQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoIHRoaXMuX2xpc3RlbkNhbGxiYWNrICk7XG5cblx0XHQvLyBUbyBwcmV2ZW50IGZyYW1lcmF0ZSBsb3NzLCBtYWtlIHN1cmUgdGhlIHZhbHVlIGhhcyBjaGFuZ2VkIGJlZm9yZSB1cGRhdGluZyB0aGUgZGlzcGxheS5cblx0XHQvLyBOb3RlOiBzYXZlKCkgaXMgdXNlZCBoZXJlIGluc3RlYWQgb2YgZ2V0VmFsdWUoKSBvbmx5IGJlY2F1c2Ugb2YgQ29sb3JDb250cm9sbGVyLiBUaGUgIT09IG9wZXJhdG9yXG5cdFx0Ly8gd29uJ3Qgd29yayBmb3IgY29sb3Igb2JqZWN0cyBvciBhcnJheXMsIGJ1dCBDb2xvckNvbnRyb2xsZXIuc2F2ZSgpIGFsd2F5cyByZXR1cm5zIGEgc3RyaW5nLlxuXG5cdFx0Y29uc3QgY3VyVmFsdWUgPSB0aGlzLnNhdmUoKTtcblxuXHRcdGlmICggY3VyVmFsdWUgIT09IHRoaXMuX2xpc3RlblByZXZWYWx1ZSApIHtcblx0XHRcdHRoaXMudXBkYXRlRGlzcGxheSgpO1xuXHRcdH1cblxuXHRcdHRoaXMuX2xpc3RlblByZXZWYWx1ZSA9IGN1clZhbHVlO1xuXG5cdH1cblxuXHQvKipcblx0ICogUmV0dXJucyBgb2JqZWN0WyBwcm9wZXJ0eSBdYC5cblx0ICogQHJldHVybnMge2FueX1cblx0ICovXG5cdGdldFZhbHVlKCkge1xuXHRcdHJldHVybiB0aGlzLm9iamVjdFsgdGhpcy5wcm9wZXJ0eSBdO1xuXHR9XG5cblx0LyoqXG5cdCAqIFNldHMgdGhlIHZhbHVlIG9mIGBvYmplY3RbIHByb3BlcnR5IF1gLCBpbnZva2VzIGFueSBgb25DaGFuZ2VgIGhhbmRsZXJzIGFuZCB1cGRhdGVzIHRoZSBkaXNwbGF5LlxuXHQgKiBAcGFyYW0ge2FueX0gdmFsdWVcblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqL1xuXHRzZXRWYWx1ZSggdmFsdWUgKSB7XG5cblx0XHRpZiAoIHRoaXMuZ2V0VmFsdWUoKSAhPT0gdmFsdWUgKSB7XG5cblx0XHRcdHRoaXMub2JqZWN0WyB0aGlzLnByb3BlcnR5IF0gPSB2YWx1ZTtcblx0XHRcdHRoaXMuX2NhbGxPbkNoYW5nZSgpO1xuXHRcdFx0dGhpcy51cGRhdGVEaXNwbGF5KCk7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gdGhpcztcblxuXHR9XG5cblx0LyoqXG5cdCAqIFVwZGF0ZXMgdGhlIGRpc3BsYXkgdG8ga2VlcCBpdCBpbiBzeW5jIHdpdGggdGhlIGN1cnJlbnQgdmFsdWUuIFVzZWZ1bCBmb3IgdXBkYXRpbmcgeW91clxuXHQgKiBjb250cm9sbGVycyB3aGVuIHRoZWlyIHZhbHVlcyBoYXZlIGJlZW4gbW9kaWZpZWQgb3V0c2lkZSBvZiB0aGUgR1VJLlxuXHQgKiBAcmV0dXJucyB7dGhpc31cblx0ICovXG5cdHVwZGF0ZURpc3BsYXkoKSB7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxuXHRsb2FkKCB2YWx1ZSApIHtcblx0XHR0aGlzLnNldFZhbHVlKCB2YWx1ZSApO1xuXHRcdHRoaXMuX2NhbGxPbkZpbmlzaENoYW5nZSgpO1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0c2F2ZSgpIHtcblx0XHRyZXR1cm4gdGhpcy5nZXRWYWx1ZSgpO1xuXHR9XG5cblx0LyoqXG5cdCAqIERlc3Ryb3lzIHRoaXMgY29udHJvbGxlciBhbmQgcmVtb3ZlcyBpdCBmcm9tIHRoZSBwYXJlbnQgR1VJLlxuXHQgKi9cblx0ZGVzdHJveSgpIHtcblx0XHR0aGlzLmxpc3RlbiggZmFsc2UgKTtcblx0XHR0aGlzLnBhcmVudC5jaGlsZHJlbi5zcGxpY2UoIHRoaXMucGFyZW50LmNoaWxkcmVuLmluZGV4T2YoIHRoaXMgKSwgMSApO1xuXHRcdHRoaXMucGFyZW50LmNvbnRyb2xsZXJzLnNwbGljZSggdGhpcy5wYXJlbnQuY29udHJvbGxlcnMuaW5kZXhPZiggdGhpcyApLCAxICk7XG5cdFx0dGhpcy5wYXJlbnQuJGNoaWxkcmVuLnJlbW92ZUNoaWxkKCB0aGlzLmRvbUVsZW1lbnQgKTtcblx0fVxuXG59XG5cbmNsYXNzIEJvb2xlYW5Db250cm9sbGVyIGV4dGVuZHMgQ29udHJvbGxlciB7XG5cblx0Y29uc3RydWN0b3IoIHBhcmVudCwgb2JqZWN0LCBwcm9wZXJ0eSApIHtcblxuXHRcdHN1cGVyKCBwYXJlbnQsIG9iamVjdCwgcHJvcGVydHksICdib29sZWFuJywgJ2xhYmVsJyApO1xuXG5cdFx0dGhpcy4kaW5wdXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCAnaW5wdXQnICk7XG5cdFx0dGhpcy4kaW5wdXQuc2V0QXR0cmlidXRlKCAndHlwZScsICdjaGVja2JveCcgKTtcblx0XHR0aGlzLiRpbnB1dC5zZXRBdHRyaWJ1dGUoICdhcmlhLWxhYmVsbGVkYnknLCB0aGlzLiRuYW1lLmlkICk7XG5cblx0XHR0aGlzLiR3aWRnZXQuYXBwZW5kQ2hpbGQoIHRoaXMuJGlucHV0ICk7XG5cblx0XHR0aGlzLiRpbnB1dC5hZGRFdmVudExpc3RlbmVyKCAnY2hhbmdlJywgKCkgPT4ge1xuXHRcdFx0dGhpcy5zZXRWYWx1ZSggdGhpcy4kaW5wdXQuY2hlY2tlZCApO1xuXHRcdFx0dGhpcy5fY2FsbE9uRmluaXNoQ2hhbmdlKCk7XG5cdFx0fSApO1xuXG5cdFx0dGhpcy4kZGlzYWJsZSA9IHRoaXMuJGlucHV0O1xuXG5cdFx0dGhpcy51cGRhdGVEaXNwbGF5KCk7XG5cblx0fVxuXG5cdHVwZGF0ZURpc3BsYXkoKSB7XG5cdFx0dGhpcy4kaW5wdXQuY2hlY2tlZCA9IHRoaXMuZ2V0VmFsdWUoKTtcblx0XHRyZXR1cm4gdGhpcztcblx0fVxuXG59XG5cbmZ1bmN0aW9uIG5vcm1hbGl6ZUNvbG9yU3RyaW5nKCBzdHJpbmcgKSB7XG5cblx0bGV0IG1hdGNoLCByZXN1bHQ7XG5cblx0aWYgKCBtYXRjaCA9IHN0cmluZy5tYXRjaCggLygjfDB4KT8oW2EtZjAtOV17Nn0pL2kgKSApIHtcblxuXHRcdHJlc3VsdCA9IG1hdGNoWyAyIF07XG5cblx0fSBlbHNlIGlmICggbWF0Y2ggPSBzdHJpbmcubWF0Y2goIC9yZ2JcXChcXHMqKFxcZCopXFxzKixcXHMqKFxcZCopXFxzKixcXHMqKFxcZCopXFxzKlxcKS8gKSApIHtcblxuXHRcdHJlc3VsdCA9IHBhcnNlSW50KCBtYXRjaFsgMSBdICkudG9TdHJpbmcoIDE2ICkucGFkU3RhcnQoIDIsIDAgKVxuXHRcdFx0KyBwYXJzZUludCggbWF0Y2hbIDIgXSApLnRvU3RyaW5nKCAxNiApLnBhZFN0YXJ0KCAyLCAwIClcblx0XHRcdCsgcGFyc2VJbnQoIG1hdGNoWyAzIF0gKS50b1N0cmluZyggMTYgKS5wYWRTdGFydCggMiwgMCApO1xuXG5cdH0gZWxzZSBpZiAoIG1hdGNoID0gc3RyaW5nLm1hdGNoKCAvXiM/KFthLWYwLTldKShbYS1mMC05XSkoW2EtZjAtOV0pJC9pICkgKSB7XG5cblx0XHRyZXN1bHQgPSBtYXRjaFsgMSBdICsgbWF0Y2hbIDEgXSArIG1hdGNoWyAyIF0gKyBtYXRjaFsgMiBdICsgbWF0Y2hbIDMgXSArIG1hdGNoWyAzIF07XG5cblx0fVxuXG5cdGlmICggcmVzdWx0ICkge1xuXHRcdHJldHVybiAnIycgKyByZXN1bHQ7XG5cdH1cblxuXHRyZXR1cm4gZmFsc2U7XG5cbn1cblxuY29uc3QgU1RSSU5HID0ge1xuXHRpc1ByaW1pdGl2ZTogdHJ1ZSxcblx0bWF0Y2g6IHYgPT4gdHlwZW9mIHYgPT09ICdzdHJpbmcnLFxuXHRmcm9tSGV4U3RyaW5nOiBub3JtYWxpemVDb2xvclN0cmluZyxcblx0dG9IZXhTdHJpbmc6IG5vcm1hbGl6ZUNvbG9yU3RyaW5nXG59O1xuXG5jb25zdCBJTlQgPSB7XG5cdGlzUHJpbWl0aXZlOiB0cnVlLFxuXHRtYXRjaDogdiA9PiB0eXBlb2YgdiA9PT0gJ251bWJlcicsXG5cdGZyb21IZXhTdHJpbmc6IHN0cmluZyA9PiBwYXJzZUludCggc3RyaW5nLnN1YnN0cmluZyggMSApLCAxNiApLFxuXHR0b0hleFN0cmluZzogdmFsdWUgPT4gJyMnICsgdmFsdWUudG9TdHJpbmcoIDE2ICkucGFkU3RhcnQoIDYsIDAgKVxufTtcblxuY29uc3QgQVJSQVkgPSB7XG5cdGlzUHJpbWl0aXZlOiBmYWxzZSxcblxuXHQvLyBUaGUgYXJyb3cgZnVuY3Rpb24gaXMgaGVyZSB0byBhcHBlYXNlIHRyZWUgc2hha2VycyBsaWtlIGVzYnVpbGQgb3Igd2VicGFjay5cblx0Ly8gU2VlIGh0dHBzOi8vZXNidWlsZC5naXRodWIuaW8vYXBpLyN0cmVlLXNoYWtpbmdcblx0bWF0Y2g6IHYgPT4gQXJyYXkuaXNBcnJheSggdiApLFxuXG5cdGZyb21IZXhTdHJpbmcoIHN0cmluZywgdGFyZ2V0LCByZ2JTY2FsZSA9IDEgKSB7XG5cblx0XHRjb25zdCBpbnQgPSBJTlQuZnJvbUhleFN0cmluZyggc3RyaW5nICk7XG5cblx0XHR0YXJnZXRbIDAgXSA9ICggaW50ID4+IDE2ICYgMjU1ICkgLyAyNTUgKiByZ2JTY2FsZTtcblx0XHR0YXJnZXRbIDEgXSA9ICggaW50ID4+IDggJiAyNTUgKSAvIDI1NSAqIHJnYlNjYWxlO1xuXHRcdHRhcmdldFsgMiBdID0gKCBpbnQgJiAyNTUgKSAvIDI1NSAqIHJnYlNjYWxlO1xuXG5cdH0sXG5cdHRvSGV4U3RyaW5nKCBbIHIsIGcsIGIgXSwgcmdiU2NhbGUgPSAxICkge1xuXG5cdFx0cmdiU2NhbGUgPSAyNTUgLyByZ2JTY2FsZTtcblxuXHRcdGNvbnN0IGludCA9ICggciAqIHJnYlNjYWxlICkgPDwgMTYgXlxuXHRcdFx0KCBnICogcmdiU2NhbGUgKSA8PCA4IF5cblx0XHRcdCggYiAqIHJnYlNjYWxlICkgPDwgMDtcblxuXHRcdHJldHVybiBJTlQudG9IZXhTdHJpbmcoIGludCApO1xuXG5cdH1cbn07XG5cbmNvbnN0IE9CSkVDVCA9IHtcblx0aXNQcmltaXRpdmU6IGZhbHNlLFxuXHRtYXRjaDogdiA9PiBPYmplY3QoIHYgKSA9PT0gdixcblx0ZnJvbUhleFN0cmluZyggc3RyaW5nLCB0YXJnZXQsIHJnYlNjYWxlID0gMSApIHtcblxuXHRcdGNvbnN0IGludCA9IElOVC5mcm9tSGV4U3RyaW5nKCBzdHJpbmcgKTtcblxuXHRcdHRhcmdldC5yID0gKCBpbnQgPj4gMTYgJiAyNTUgKSAvIDI1NSAqIHJnYlNjYWxlO1xuXHRcdHRhcmdldC5nID0gKCBpbnQgPj4gOCAmIDI1NSApIC8gMjU1ICogcmdiU2NhbGU7XG5cdFx0dGFyZ2V0LmIgPSAoIGludCAmIDI1NSApIC8gMjU1ICogcmdiU2NhbGU7XG5cblx0fSxcblx0dG9IZXhTdHJpbmcoIHsgciwgZywgYiB9LCByZ2JTY2FsZSA9IDEgKSB7XG5cblx0XHRyZ2JTY2FsZSA9IDI1NSAvIHJnYlNjYWxlO1xuXG5cdFx0Y29uc3QgaW50ID0gKCByICogcmdiU2NhbGUgKSA8PCAxNiBeXG5cdFx0XHQoIGcgKiByZ2JTY2FsZSApIDw8IDggXlxuXHRcdFx0KCBiICogcmdiU2NhbGUgKSA8PCAwO1xuXG5cdFx0cmV0dXJuIElOVC50b0hleFN0cmluZyggaW50ICk7XG5cblx0fVxufTtcblxuY29uc3QgRk9STUFUUyA9IFsgU1RSSU5HLCBJTlQsIEFSUkFZLCBPQkpFQ1QgXTtcblxuZnVuY3Rpb24gZ2V0Q29sb3JGb3JtYXQoIHZhbHVlICkge1xuXHRyZXR1cm4gRk9STUFUUy5maW5kKCBmb3JtYXQgPT4gZm9ybWF0Lm1hdGNoKCB2YWx1ZSApICk7XG59XG5cbmNsYXNzIENvbG9yQ29udHJvbGxlciBleHRlbmRzIENvbnRyb2xsZXIge1xuXG5cdGNvbnN0cnVjdG9yKCBwYXJlbnQsIG9iamVjdCwgcHJvcGVydHksIHJnYlNjYWxlICkge1xuXG5cdFx0c3VwZXIoIHBhcmVudCwgb2JqZWN0LCBwcm9wZXJ0eSwgJ2NvbG9yJyApO1xuXG5cdFx0dGhpcy4kaW5wdXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCAnaW5wdXQnICk7XG5cdFx0dGhpcy4kaW5wdXQuc2V0QXR0cmlidXRlKCAndHlwZScsICdjb2xvcicgKTtcblx0XHR0aGlzLiRpbnB1dC5zZXRBdHRyaWJ1dGUoICd0YWJpbmRleCcsIC0xICk7XG5cdFx0dGhpcy4kaW5wdXQuc2V0QXR0cmlidXRlKCAnYXJpYS1sYWJlbGxlZGJ5JywgdGhpcy4kbmFtZS5pZCApO1xuXG5cdFx0dGhpcy4kdGV4dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoICdpbnB1dCcgKTtcblx0XHR0aGlzLiR0ZXh0LnNldEF0dHJpYnV0ZSggJ3R5cGUnLCAndGV4dCcgKTtcblx0XHR0aGlzLiR0ZXh0LnNldEF0dHJpYnV0ZSggJ3NwZWxsY2hlY2snLCAnZmFsc2UnICk7XG5cdFx0dGhpcy4kdGV4dC5zZXRBdHRyaWJ1dGUoICdhcmlhLWxhYmVsbGVkYnknLCB0aGlzLiRuYW1lLmlkICk7XG5cblx0XHR0aGlzLiRkaXNwbGF5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCggJ2RpdicgKTtcblx0XHR0aGlzLiRkaXNwbGF5LmNsYXNzTGlzdC5hZGQoICdkaXNwbGF5JyApO1xuXG5cdFx0dGhpcy4kZGlzcGxheS5hcHBlbmRDaGlsZCggdGhpcy4kaW5wdXQgKTtcblx0XHR0aGlzLiR3aWRnZXQuYXBwZW5kQ2hpbGQoIHRoaXMuJGRpc3BsYXkgKTtcblx0XHR0aGlzLiR3aWRnZXQuYXBwZW5kQ2hpbGQoIHRoaXMuJHRleHQgKTtcblxuXHRcdHRoaXMuX2Zvcm1hdCA9IGdldENvbG9yRm9ybWF0KCB0aGlzLmluaXRpYWxWYWx1ZSApO1xuXHRcdHRoaXMuX3JnYlNjYWxlID0gcmdiU2NhbGU7XG5cblx0XHR0aGlzLl9pbml0aWFsVmFsdWVIZXhTdHJpbmcgPSB0aGlzLnNhdmUoKTtcblx0XHR0aGlzLl90ZXh0Rm9jdXNlZCA9IGZhbHNlO1xuXG5cdFx0dGhpcy4kaW5wdXQuYWRkRXZlbnRMaXN0ZW5lciggJ2lucHV0JywgKCkgPT4ge1xuXHRcdFx0dGhpcy5fc2V0VmFsdWVGcm9tSGV4U3RyaW5nKCB0aGlzLiRpbnB1dC52YWx1ZSApO1xuXHRcdH0gKTtcblxuXHRcdHRoaXMuJGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoICdibHVyJywgKCkgPT4ge1xuXHRcdFx0dGhpcy5fY2FsbE9uRmluaXNoQ2hhbmdlKCk7XG5cdFx0fSApO1xuXG5cdFx0dGhpcy4kdGV4dC5hZGRFdmVudExpc3RlbmVyKCAnaW5wdXQnLCAoKSA9PiB7XG5cdFx0XHRjb25zdCB0cnlQYXJzZSA9IG5vcm1hbGl6ZUNvbG9yU3RyaW5nKCB0aGlzLiR0ZXh0LnZhbHVlICk7XG5cdFx0XHRpZiAoIHRyeVBhcnNlICkge1xuXHRcdFx0XHR0aGlzLl9zZXRWYWx1ZUZyb21IZXhTdHJpbmcoIHRyeVBhcnNlICk7XG5cdFx0XHR9XG5cdFx0fSApO1xuXG5cdFx0dGhpcy4kdGV4dC5hZGRFdmVudExpc3RlbmVyKCAnZm9jdXMnLCAoKSA9PiB7XG5cdFx0XHR0aGlzLl90ZXh0Rm9jdXNlZCA9IHRydWU7XG5cdFx0XHR0aGlzLiR0ZXh0LnNlbGVjdCgpO1xuXHRcdH0gKTtcblxuXHRcdHRoaXMuJHRleHQuYWRkRXZlbnRMaXN0ZW5lciggJ2JsdXInLCAoKSA9PiB7XG5cdFx0XHR0aGlzLl90ZXh0Rm9jdXNlZCA9IGZhbHNlO1xuXHRcdFx0dGhpcy51cGRhdGVEaXNwbGF5KCk7XG5cdFx0XHR0aGlzLl9jYWxsT25GaW5pc2hDaGFuZ2UoKTtcblx0XHR9ICk7XG5cblx0XHR0aGlzLiRkaXNhYmxlID0gdGhpcy4kdGV4dDtcblxuXHRcdHRoaXMudXBkYXRlRGlzcGxheSgpO1xuXG5cdH1cblxuXHRyZXNldCgpIHtcblx0XHR0aGlzLl9zZXRWYWx1ZUZyb21IZXhTdHJpbmcoIHRoaXMuX2luaXRpYWxWYWx1ZUhleFN0cmluZyApO1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0X3NldFZhbHVlRnJvbUhleFN0cmluZyggdmFsdWUgKSB7XG5cblx0XHRpZiAoIHRoaXMuX2Zvcm1hdC5pc1ByaW1pdGl2ZSApIHtcblxuXHRcdFx0Y29uc3QgbmV3VmFsdWUgPSB0aGlzLl9mb3JtYXQuZnJvbUhleFN0cmluZyggdmFsdWUgKTtcblx0XHRcdHRoaXMuc2V0VmFsdWUoIG5ld1ZhbHVlICk7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHR0aGlzLl9mb3JtYXQuZnJvbUhleFN0cmluZyggdmFsdWUsIHRoaXMuZ2V0VmFsdWUoKSwgdGhpcy5fcmdiU2NhbGUgKTtcblx0XHRcdHRoaXMuX2NhbGxPbkNoYW5nZSgpO1xuXHRcdFx0dGhpcy51cGRhdGVEaXNwbGF5KCk7XG5cblx0XHR9XG5cblx0fVxuXG5cdHNhdmUoKSB7XG5cdFx0cmV0dXJuIHRoaXMuX2Zvcm1hdC50b0hleFN0cmluZyggdGhpcy5nZXRWYWx1ZSgpLCB0aGlzLl9yZ2JTY2FsZSApO1xuXHR9XG5cblx0bG9hZCggdmFsdWUgKSB7XG5cdFx0dGhpcy5fc2V0VmFsdWVGcm9tSGV4U3RyaW5nKCB2YWx1ZSApO1xuXHRcdHRoaXMuX2NhbGxPbkZpbmlzaENoYW5nZSgpO1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0dXBkYXRlRGlzcGxheSgpIHtcblx0XHR0aGlzLiRpbnB1dC52YWx1ZSA9IHRoaXMuX2Zvcm1hdC50b0hleFN0cmluZyggdGhpcy5nZXRWYWx1ZSgpLCB0aGlzLl9yZ2JTY2FsZSApO1xuXHRcdGlmICggIXRoaXMuX3RleHRGb2N1c2VkICkge1xuXHRcdFx0dGhpcy4kdGV4dC52YWx1ZSA9IHRoaXMuJGlucHV0LnZhbHVlLnN1YnN0cmluZyggMSApO1xuXHRcdH1cblx0XHR0aGlzLiRkaXNwbGF5LnN0eWxlLmJhY2tncm91bmRDb2xvciA9IHRoaXMuJGlucHV0LnZhbHVlO1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cbn1cblxuY2xhc3MgRnVuY3Rpb25Db250cm9sbGVyIGV4dGVuZHMgQ29udHJvbGxlciB7XG5cblx0Y29uc3RydWN0b3IoIHBhcmVudCwgb2JqZWN0LCBwcm9wZXJ0eSApIHtcblxuXHRcdHN1cGVyKCBwYXJlbnQsIG9iamVjdCwgcHJvcGVydHksICdmdW5jdGlvbicgKTtcblxuXHRcdC8vIEJ1dHRvbnMgYXJlIHRoZSBvbmx5IGNhc2Ugd2hlcmUgd2lkZ2V0IGNvbnRhaW5zIG5hbWVcblx0XHR0aGlzLiRidXR0b24gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCAnYnV0dG9uJyApO1xuXHRcdHRoaXMuJGJ1dHRvbi5hcHBlbmRDaGlsZCggdGhpcy4kbmFtZSApO1xuXHRcdHRoaXMuJHdpZGdldC5hcHBlbmRDaGlsZCggdGhpcy4kYnV0dG9uICk7XG5cblx0XHR0aGlzLiRidXR0b24uYWRkRXZlbnRMaXN0ZW5lciggJ2NsaWNrJywgZSA9PiB7XG5cdFx0XHRlLnByZXZlbnREZWZhdWx0KCk7XG5cdFx0XHR0aGlzLmdldFZhbHVlKCkuY2FsbCggdGhpcy5vYmplY3QgKTtcblx0XHRcdHRoaXMuX2NhbGxPbkNoYW5nZSgpO1xuXHRcdH0gKTtcblxuXHRcdC8vIGVuYWJsZXMgOmFjdGl2ZSBwc2V1ZG8gY2xhc3Mgb24gbW9iaWxlXG5cdFx0dGhpcy4kYnV0dG9uLmFkZEV2ZW50TGlzdGVuZXIoICd0b3VjaHN0YXJ0JywgKCkgPT4ge30sIHsgcGFzc2l2ZTogdHJ1ZSB9ICk7XG5cblx0XHR0aGlzLiRkaXNhYmxlID0gdGhpcy4kYnV0dG9uO1xuXG5cdH1cblxufVxuXG5jbGFzcyBOdW1iZXJDb250cm9sbGVyIGV4dGVuZHMgQ29udHJvbGxlciB7XG5cblx0Y29uc3RydWN0b3IoIHBhcmVudCwgb2JqZWN0LCBwcm9wZXJ0eSwgbWluLCBtYXgsIHN0ZXAgKSB7XG5cblx0XHRzdXBlciggcGFyZW50LCBvYmplY3QsIHByb3BlcnR5LCAnbnVtYmVyJyApO1xuXG5cdFx0dGhpcy5faW5pdElucHV0KCk7XG5cblx0XHR0aGlzLm1pbiggbWluICk7XG5cdFx0dGhpcy5tYXgoIG1heCApO1xuXG5cdFx0Y29uc3Qgc3RlcEV4cGxpY2l0ID0gc3RlcCAhPT0gdW5kZWZpbmVkO1xuXHRcdHRoaXMuc3RlcCggc3RlcEV4cGxpY2l0ID8gc3RlcCA6IHRoaXMuX2dldEltcGxpY2l0U3RlcCgpLCBzdGVwRXhwbGljaXQgKTtcblxuXHRcdHRoaXMudXBkYXRlRGlzcGxheSgpO1xuXG5cdH1cblxuXHRkZWNpbWFscyggZGVjaW1hbHMgKSB7XG5cdFx0dGhpcy5fZGVjaW1hbHMgPSBkZWNpbWFscztcblx0XHR0aGlzLnVwZGF0ZURpc3BsYXkoKTtcblx0XHRyZXR1cm4gdGhpcztcblx0fVxuXG5cdG1pbiggbWluICkge1xuXHRcdHRoaXMuX21pbiA9IG1pbjtcblx0XHR0aGlzLl9vblVwZGF0ZU1pbk1heCgpO1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0bWF4KCBtYXggKSB7XG5cdFx0dGhpcy5fbWF4ID0gbWF4O1xuXHRcdHRoaXMuX29uVXBkYXRlTWluTWF4KCk7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxuXHRzdGVwKCBzdGVwLCBleHBsaWNpdCA9IHRydWUgKSB7XG5cdFx0dGhpcy5fc3RlcCA9IHN0ZXA7XG5cdFx0dGhpcy5fc3RlcEV4cGxpY2l0ID0gZXhwbGljaXQ7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxuXHR1cGRhdGVEaXNwbGF5KCkge1xuXG5cdFx0Y29uc3QgdmFsdWUgPSB0aGlzLmdldFZhbHVlKCk7XG5cblx0XHRpZiAoIHRoaXMuX2hhc1NsaWRlciApIHtcblxuXHRcdFx0bGV0IHBlcmNlbnQgPSAoIHZhbHVlIC0gdGhpcy5fbWluICkgLyAoIHRoaXMuX21heCAtIHRoaXMuX21pbiApO1xuXHRcdFx0cGVyY2VudCA9IE1hdGgubWF4KCAwLCBNYXRoLm1pbiggcGVyY2VudCwgMSApICk7XG5cblx0XHRcdHRoaXMuJGZpbGwuc3R5bGUud2lkdGggPSBwZXJjZW50ICogMTAwICsgJyUnO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCAhdGhpcy5faW5wdXRGb2N1c2VkICkge1xuXHRcdFx0dGhpcy4kaW5wdXQudmFsdWUgPSB0aGlzLl9kZWNpbWFscyA9PT0gdW5kZWZpbmVkID8gdmFsdWUgOiB2YWx1ZS50b0ZpeGVkKCB0aGlzLl9kZWNpbWFscyApO1xuXHRcdH1cblxuXHRcdHJldHVybiB0aGlzO1xuXG5cdH1cblxuXHRfaW5pdElucHV0KCkge1xuXG5cdFx0dGhpcy4kaW5wdXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCAnaW5wdXQnICk7XG5cdFx0dGhpcy4kaW5wdXQuc2V0QXR0cmlidXRlKCAndHlwZScsICd0ZXh0JyApO1xuXHRcdHRoaXMuJGlucHV0LnNldEF0dHJpYnV0ZSggJ2FyaWEtbGFiZWxsZWRieScsIHRoaXMuJG5hbWUuaWQgKTtcblxuXHRcdC8vIE9uIHRvdWNoIGRldmljZXMgb25seSwgdXNlIGlucHV0W3R5cGU9bnVtYmVyXSB0byBmb3JjZSBhIG51bWVyaWMga2V5Ym9hcmQuXG5cdFx0Ly8gSWRlYWxseSB3ZSBjb3VsZCB1c2Ugb25lIGlucHV0IHR5cGUgZXZlcnl3aGVyZSwgYnV0IFt0eXBlPW51bWJlcl0gaGFzIHF1aXJrc1xuXHRcdC8vIG9uIGRlc2t0b3AsIGFuZCBbaW5wdXRtb2RlPWRlY2ltYWxdIGhhcyBxdWlya3Mgb24gaU9TLlxuXHRcdC8vIFNlZSBodHRwczovL2dpdGh1Yi5jb20vZ2VvcmdlYWx3YXlzL2xpbC1ndWkvcHVsbC8xNlxuXG5cdFx0Y29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhKCAnKHBvaW50ZXI6IGNvYXJzZSknICkubWF0Y2hlcztcblxuXHRcdGlmICggaXNUb3VjaCApIHtcblx0XHRcdHRoaXMuJGlucHV0LnNldEF0dHJpYnV0ZSggJ3R5cGUnLCAnbnVtYmVyJyApO1xuXHRcdFx0dGhpcy4kaW5wdXQuc2V0QXR0cmlidXRlKCAnc3RlcCcsICdhbnknICk7XG5cdFx0fVxuXG5cdFx0dGhpcy4kd2lkZ2V0LmFwcGVuZENoaWxkKCB0aGlzLiRpbnB1dCApO1xuXG5cdFx0dGhpcy4kZGlzYWJsZSA9IHRoaXMuJGlucHV0O1xuXG5cdFx0Y29uc3Qgb25JbnB1dCA9ICgpID0+IHtcblxuXHRcdFx0bGV0IHZhbHVlID0gcGFyc2VGbG9hdCggdGhpcy4kaW5wdXQudmFsdWUgKTtcblxuXHRcdFx0aWYgKCBpc05hTiggdmFsdWUgKSApIHJldHVybjtcblxuXHRcdFx0aWYgKCB0aGlzLl9zdGVwRXhwbGljaXQgKSB7XG5cdFx0XHRcdHZhbHVlID0gdGhpcy5fc25hcCggdmFsdWUgKTtcblx0XHRcdH1cblxuXHRcdFx0dGhpcy5zZXRWYWx1ZSggdGhpcy5fY2xhbXAoIHZhbHVlICkgKTtcblxuXHRcdH07XG5cblx0XHQvLyBLZXlzICYgbW91c2Ugd2hlZWxcblx0XHQvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuXHRcdGNvbnN0IGluY3JlbWVudCA9IGRlbHRhID0+IHtcblxuXHRcdFx0Y29uc3QgdmFsdWUgPSBwYXJzZUZsb2F0KCB0aGlzLiRpbnB1dC52YWx1ZSApO1xuXG5cdFx0XHRpZiAoIGlzTmFOKCB2YWx1ZSApICkgcmV0dXJuO1xuXG5cdFx0XHR0aGlzLl9zbmFwQ2xhbXBTZXRWYWx1ZSggdmFsdWUgKyBkZWx0YSApO1xuXG5cdFx0XHQvLyBGb3JjZSB0aGUgaW5wdXQgdG8gdXBkYXRlRGlzcGxheSB3aGVuIGl0J3MgZm9jdXNlZFxuXHRcdFx0dGhpcy4kaW5wdXQudmFsdWUgPSB0aGlzLmdldFZhbHVlKCk7XG5cblx0XHR9O1xuXG5cdFx0Y29uc3Qgb25LZXlEb3duID0gZSA9PiB7XG5cdFx0XHQvLyBVc2luZyBgZS5rZXlgIGluc3RlYWQgb2YgYGUuY29kZWAgYWxzbyBjYXRjaGVzIE51bXBhZEVudGVyXG5cdFx0XHRpZiAoIGUua2V5ID09PSAnRW50ZXInICkge1xuXHRcdFx0XHR0aGlzLiRpbnB1dC5ibHVyKCk7XG5cdFx0XHR9XG5cdFx0XHRpZiAoIGUuY29kZSA9PT0gJ0Fycm93VXAnICkge1xuXHRcdFx0XHRlLnByZXZlbnREZWZhdWx0KCk7XG5cdFx0XHRcdGluY3JlbWVudCggdGhpcy5fc3RlcCAqIHRoaXMuX2Fycm93S2V5TXVsdGlwbGllciggZSApICk7XG5cdFx0XHR9XG5cdFx0XHRpZiAoIGUuY29kZSA9PT0gJ0Fycm93RG93bicgKSB7XG5cdFx0XHRcdGUucHJldmVudERlZmF1bHQoKTtcblx0XHRcdFx0aW5jcmVtZW50KCB0aGlzLl9zdGVwICogdGhpcy5fYXJyb3dLZXlNdWx0aXBsaWVyKCBlICkgKiAtMSApO1xuXHRcdFx0fVxuXHRcdH07XG5cblx0XHRjb25zdCBvbldoZWVsID0gZSA9PiB7XG5cdFx0XHRpZiAoIHRoaXMuX2lucHV0Rm9jdXNlZCApIHtcblx0XHRcdFx0ZS5wcmV2ZW50RGVmYXVsdCgpO1xuXHRcdFx0XHRpbmNyZW1lbnQoIHRoaXMuX3N0ZXAgKiB0aGlzLl9ub3JtYWxpemVNb3VzZVdoZWVsKCBlICkgKTtcblx0XHRcdH1cblx0XHR9O1xuXG5cdFx0Ly8gVmVydGljYWwgZHJhZ1xuXHRcdC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG5cdFx0bGV0IHRlc3RpbmdGb3JWZXJ0aWNhbERyYWcgPSBmYWxzZSxcblx0XHRcdGluaXRDbGllbnRYLFxuXHRcdFx0aW5pdENsaWVudFksXG5cdFx0XHRwcmV2Q2xpZW50WSxcblx0XHRcdGluaXRWYWx1ZSxcblx0XHRcdGRyYWdEZWx0YTtcblxuXHRcdC8vIE9uY2UgdGhlIG1vdXNlIGlzIGRyYWdnZWQgbW9yZSB0aGFuIERSQUdfVEhSRVNIIHB4IG9uIGFueSBheGlzLCB3ZSBkZWNpZGVcblx0XHQvLyBvbiB0aGUgdXNlcidzIGludGVudDogaG9yaXpvbnRhbCBtZWFucyBoaWdobGlnaHQsIHZlcnRpY2FsIG1lYW5zIGRyYWcuXG5cdFx0Y29uc3QgRFJBR19USFJFU0ggPSA1O1xuXG5cdFx0Y29uc3Qgb25Nb3VzZURvd24gPSBlID0+IHtcblxuXHRcdFx0aW5pdENsaWVudFggPSBlLmNsaWVudFg7XG5cdFx0XHRpbml0Q2xpZW50WSA9IHByZXZDbGllbnRZID0gZS5jbGllbnRZO1xuXHRcdFx0dGVzdGluZ0ZvclZlcnRpY2FsRHJhZyA9IHRydWU7XG5cblx0XHRcdGluaXRWYWx1ZSA9IHRoaXMuZ2V0VmFsdWUoKTtcblx0XHRcdGRyYWdEZWx0YSA9IDA7XG5cblx0XHRcdHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCAnbW91c2Vtb3ZlJywgb25Nb3VzZU1vdmUgKTtcblx0XHRcdHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCAnbW91c2V1cCcsIG9uTW91c2VVcCApO1xuXG5cdFx0fTtcblxuXHRcdGNvbnN0IG9uTW91c2VNb3ZlID0gZSA9PiB7XG5cblx0XHRcdGlmICggdGVzdGluZ0ZvclZlcnRpY2FsRHJhZyApIHtcblxuXHRcdFx0XHRjb25zdCBkeCA9IGUuY2xpZW50WCAtIGluaXRDbGllbnRYO1xuXHRcdFx0XHRjb25zdCBkeSA9IGUuY2xpZW50WSAtIGluaXRDbGllbnRZO1xuXG5cdFx0XHRcdGlmICggTWF0aC5hYnMoIGR5ICkgPiBEUkFHX1RIUkVTSCApIHtcblxuXHRcdFx0XHRcdGUucHJldmVudERlZmF1bHQoKTtcblx0XHRcdFx0XHR0aGlzLiRpbnB1dC5ibHVyKCk7XG5cdFx0XHRcdFx0dGVzdGluZ0ZvclZlcnRpY2FsRHJhZyA9IGZhbHNlO1xuXHRcdFx0XHRcdHRoaXMuX3NldERyYWdnaW5nU3R5bGUoIHRydWUsICd2ZXJ0aWNhbCcgKTtcblxuXHRcdFx0XHR9IGVsc2UgaWYgKCBNYXRoLmFicyggZHggKSA+IERSQUdfVEhSRVNIICkge1xuXG5cdFx0XHRcdFx0b25Nb3VzZVVwKCk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHRcdC8vIFRoaXMgaXNuJ3QgYW4gZWxzZSBzbyB0aGF0IHRoZSBmaXJzdCBtb3ZlIGNvdW50cyB0b3dhcmRzIGRyYWdEZWx0YVxuXHRcdFx0aWYgKCAhdGVzdGluZ0ZvclZlcnRpY2FsRHJhZyApIHtcblxuXHRcdFx0XHRjb25zdCBkeSA9IGUuY2xpZW50WSAtIHByZXZDbGllbnRZO1xuXG5cdFx0XHRcdGRyYWdEZWx0YSAtPSBkeSAqIHRoaXMuX3N0ZXAgKiB0aGlzLl9hcnJvd0tleU11bHRpcGxpZXIoIGUgKTtcblxuXHRcdFx0XHQvLyBDbGFtcCBkcmFnRGVsdGEgc28gd2UgZG9uJ3QgaGF2ZSAnZGVhZCBzcGFjZScgYWZ0ZXIgZHJhZ2dpbmcgcGFzdCBib3VuZHMuXG5cdFx0XHRcdC8vIFdlJ3JlIG9rYXkgd2l0aCB0aGUgZmFjdCB0aGF0IGJvdW5kcyBjYW4gYmUgdW5kZWZpbmVkIGhlcmUuXG5cdFx0XHRcdGlmICggaW5pdFZhbHVlICsgZHJhZ0RlbHRhID4gdGhpcy5fbWF4ICkge1xuXHRcdFx0XHRcdGRyYWdEZWx0YSA9IHRoaXMuX21heCAtIGluaXRWYWx1ZTtcblx0XHRcdFx0fSBlbHNlIGlmICggaW5pdFZhbHVlICsgZHJhZ0RlbHRhIDwgdGhpcy5fbWluICkge1xuXHRcdFx0XHRcdGRyYWdEZWx0YSA9IHRoaXMuX21pbiAtIGluaXRWYWx1ZTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHRoaXMuX3NuYXBDbGFtcFNldFZhbHVlKCBpbml0VmFsdWUgKyBkcmFnRGVsdGEgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRwcmV2Q2xpZW50WSA9IGUuY2xpZW50WTtcblxuXHRcdH07XG5cblx0XHRjb25zdCBvbk1vdXNlVXAgPSAoKSA9PiB7XG5cdFx0XHR0aGlzLl9zZXREcmFnZ2luZ1N0eWxlKCBmYWxzZSwgJ3ZlcnRpY2FsJyApO1xuXHRcdFx0dGhpcy5fY2FsbE9uRmluaXNoQ2hhbmdlKCk7XG5cdFx0XHR3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lciggJ21vdXNlbW92ZScsIG9uTW91c2VNb3ZlICk7XG5cdFx0XHR3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lciggJ21vdXNldXAnLCBvbk1vdXNlVXAgKTtcblx0XHR9O1xuXG5cdFx0Ly8gRm9jdXMgc3RhdGUgJiBvbkZpbmlzaENoYW5nZVxuXHRcdC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG5cdFx0Y29uc3Qgb25Gb2N1cyA9ICgpID0+IHtcblx0XHRcdHRoaXMuX2lucHV0Rm9jdXNlZCA9IHRydWU7XG5cdFx0fTtcblxuXHRcdGNvbnN0IG9uQmx1ciA9ICgpID0+IHtcblx0XHRcdHRoaXMuX2lucHV0Rm9jdXNlZCA9IGZhbHNlO1xuXHRcdFx0dGhpcy51cGRhdGVEaXNwbGF5KCk7XG5cdFx0XHR0aGlzLl9jYWxsT25GaW5pc2hDaGFuZ2UoKTtcblx0XHR9O1xuXG5cdFx0dGhpcy4kaW5wdXQuYWRkRXZlbnRMaXN0ZW5lciggJ2lucHV0Jywgb25JbnB1dCApO1xuXHRcdHRoaXMuJGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoICdrZXlkb3duJywgb25LZXlEb3duICk7XG5cdFx0dGhpcy4kaW5wdXQuYWRkRXZlbnRMaXN0ZW5lciggJ3doZWVsJywgb25XaGVlbCwgeyBwYXNzaXZlOiBmYWxzZSB9ICk7XG5cdFx0dGhpcy4kaW5wdXQuYWRkRXZlbnRMaXN0ZW5lciggJ21vdXNlZG93bicsIG9uTW91c2VEb3duICk7XG5cdFx0dGhpcy4kaW5wdXQuYWRkRXZlbnRMaXN0ZW5lciggJ2ZvY3VzJywgb25Gb2N1cyApO1xuXHRcdHRoaXMuJGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoICdibHVyJywgb25CbHVyICk7XG5cblx0fVxuXG5cdF9pbml0U2xpZGVyKCkge1xuXG5cdFx0dGhpcy5faGFzU2xpZGVyID0gdHJ1ZTtcblxuXHRcdC8vIEJ1aWxkIERPTVxuXHRcdC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG5cdFx0dGhpcy4kc2xpZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCggJ2RpdicgKTtcblx0XHR0aGlzLiRzbGlkZXIuY2xhc3NMaXN0LmFkZCggJ3NsaWRlcicgKTtcblxuXHRcdHRoaXMuJGZpbGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCAnZGl2JyApO1xuXHRcdHRoaXMuJGZpbGwuY2xhc3NMaXN0LmFkZCggJ2ZpbGwnICk7XG5cblx0XHR0aGlzLiRzbGlkZXIuYXBwZW5kQ2hpbGQoIHRoaXMuJGZpbGwgKTtcblx0XHR0aGlzLiR3aWRnZXQuaW5zZXJ0QmVmb3JlKCB0aGlzLiRzbGlkZXIsIHRoaXMuJGlucHV0ICk7XG5cblx0XHR0aGlzLmRvbUVsZW1lbnQuY2xhc3NMaXN0LmFkZCggJ2hhc1NsaWRlcicgKTtcblxuXHRcdC8vIE1hcCBjbGllbnRYIHRvIHZhbHVlXG5cdFx0Ly8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cblx0XHRjb25zdCBtYXAgPSAoIHYsIGEsIGIsIGMsIGQgKSA9PiB7XG5cdFx0XHRyZXR1cm4gKCB2IC0gYSApIC8gKCBiIC0gYSApICogKCBkIC0gYyApICsgYztcblx0XHR9O1xuXG5cdFx0Y29uc3Qgc2V0VmFsdWVGcm9tWCA9IGNsaWVudFggPT4ge1xuXHRcdFx0Y29uc3QgcmVjdCA9IHRoaXMuJHNsaWRlci5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcblx0XHRcdGxldCB2YWx1ZSA9IG1hcCggY2xpZW50WCwgcmVjdC5sZWZ0LCByZWN0LnJpZ2h0LCB0aGlzLl9taW4sIHRoaXMuX21heCApO1xuXHRcdFx0dGhpcy5fc25hcENsYW1wU2V0VmFsdWUoIHZhbHVlICk7XG5cdFx0fTtcblxuXHRcdC8vIE1vdXNlIGRyYWdcblx0XHQvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuXHRcdGNvbnN0IG1vdXNlRG93biA9IGUgPT4ge1xuXHRcdFx0dGhpcy5fc2V0RHJhZ2dpbmdTdHlsZSggdHJ1ZSApO1xuXHRcdFx0c2V0VmFsdWVGcm9tWCggZS5jbGllbnRYICk7XG5cdFx0XHR3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lciggJ21vdXNlbW92ZScsIG1vdXNlTW92ZSApO1xuXHRcdFx0d2luZG93LmFkZEV2ZW50TGlzdGVuZXIoICdtb3VzZXVwJywgbW91c2VVcCApO1xuXHRcdH07XG5cblx0XHRjb25zdCBtb3VzZU1vdmUgPSBlID0+IHtcblx0XHRcdHNldFZhbHVlRnJvbVgoIGUuY2xpZW50WCApO1xuXHRcdH07XG5cblx0XHRjb25zdCBtb3VzZVVwID0gKCkgPT4ge1xuXHRcdFx0dGhpcy5fY2FsbE9uRmluaXNoQ2hhbmdlKCk7XG5cdFx0XHR0aGlzLl9zZXREcmFnZ2luZ1N0eWxlKCBmYWxzZSApO1xuXHRcdFx0d2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoICdtb3VzZW1vdmUnLCBtb3VzZU1vdmUgKTtcblx0XHRcdHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCAnbW91c2V1cCcsIG1vdXNlVXAgKTtcblx0XHR9O1xuXG5cdFx0Ly8gVG91Y2ggZHJhZ1xuXHRcdC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG5cdFx0bGV0IHRlc3RpbmdGb3JTY3JvbGwgPSBmYWxzZSwgcHJldkNsaWVudFgsIHByZXZDbGllbnRZO1xuXG5cdFx0Y29uc3QgYmVnaW5Ub3VjaERyYWcgPSBlID0+IHtcblx0XHRcdGUucHJldmVudERlZmF1bHQoKTtcblx0XHRcdHRoaXMuX3NldERyYWdnaW5nU3R5bGUoIHRydWUgKTtcblx0XHRcdHNldFZhbHVlRnJvbVgoIGUudG91Y2hlc1sgMCBdLmNsaWVudFggKTtcblx0XHRcdHRlc3RpbmdGb3JTY3JvbGwgPSBmYWxzZTtcblx0XHR9O1xuXG5cdFx0Y29uc3Qgb25Ub3VjaFN0YXJ0ID0gZSA9PiB7XG5cblx0XHRcdGlmICggZS50b3VjaGVzLmxlbmd0aCA+IDEgKSByZXR1cm47XG5cblx0XHRcdC8vIElmIHdlJ3JlIGluIGEgc2Nyb2xsYWJsZSBjb250YWluZXIsIHdlIHNob3VsZCB3YWl0IGZvciB0aGUgZmlyc3Rcblx0XHRcdC8vIHRvdWNobW92ZSB0byBzZWUgaWYgdGhlIHVzZXIgaXMgdHJ5aW5nIHRvIHNsaWRlIG9yIHNjcm9sbC5cblx0XHRcdGlmICggdGhpcy5faGFzU2Nyb2xsQmFyICkge1xuXG5cdFx0XHRcdHByZXZDbGllbnRYID0gZS50b3VjaGVzWyAwIF0uY2xpZW50WDtcblx0XHRcdFx0cHJldkNsaWVudFkgPSBlLnRvdWNoZXNbIDAgXS5jbGllbnRZO1xuXHRcdFx0XHR0ZXN0aW5nRm9yU2Nyb2xsID0gdHJ1ZTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHQvLyBPdGhlcndpc2UsIHdlIGNhbiBzZXQgdGhlIHZhbHVlIHN0cmFpZ2h0IGF3YXkgb24gdG91Y2hzdGFydC5cblx0XHRcdFx0YmVnaW5Ub3VjaERyYWcoIGUgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHR3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lciggJ3RvdWNobW92ZScsIG9uVG91Y2hNb3ZlLCB7IHBhc3NpdmU6IGZhbHNlIH0gKTtcblx0XHRcdHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCAndG91Y2hlbmQnLCBvblRvdWNoRW5kICk7XG5cblx0XHR9O1xuXG5cdFx0Y29uc3Qgb25Ub3VjaE1vdmUgPSBlID0+IHtcblxuXHRcdFx0aWYgKCB0ZXN0aW5nRm9yU2Nyb2xsICkge1xuXG5cdFx0XHRcdGNvbnN0IGR4ID0gZS50b3VjaGVzWyAwIF0uY2xpZW50WCAtIHByZXZDbGllbnRYO1xuXHRcdFx0XHRjb25zdCBkeSA9IGUudG91Y2hlc1sgMCBdLmNsaWVudFkgLSBwcmV2Q2xpZW50WTtcblxuXHRcdFx0XHRpZiAoIE1hdGguYWJzKCBkeCApID4gTWF0aC5hYnMoIGR5ICkgKSB7XG5cblx0XHRcdFx0XHQvLyBXZSBtb3ZlZCBob3Jpem9udGFsbHksIHNldCB0aGUgdmFsdWUgYW5kIHN0b3AgY2hlY2tpbmcuXG5cdFx0XHRcdFx0YmVnaW5Ub3VjaERyYWcoIGUgKTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0Ly8gVGhpcyB3YXMsIGluIGZhY3QsIGFuIGF0dGVtcHQgdG8gc2Nyb2xsLiBBYm9ydC5cblx0XHRcdFx0XHR3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lciggJ3RvdWNobW92ZScsIG9uVG91Y2hNb3ZlICk7XG5cdFx0XHRcdFx0d2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoICd0b3VjaGVuZCcsIG9uVG91Y2hFbmQgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0ZS5wcmV2ZW50RGVmYXVsdCgpO1xuXHRcdFx0XHRzZXRWYWx1ZUZyb21YKCBlLnRvdWNoZXNbIDAgXS5jbGllbnRYICk7XG5cblx0XHRcdH1cblxuXHRcdH07XG5cblx0XHRjb25zdCBvblRvdWNoRW5kID0gKCkgPT4ge1xuXHRcdFx0dGhpcy5fY2FsbE9uRmluaXNoQ2hhbmdlKCk7XG5cdFx0XHR0aGlzLl9zZXREcmFnZ2luZ1N0eWxlKCBmYWxzZSApO1xuXHRcdFx0d2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoICd0b3VjaG1vdmUnLCBvblRvdWNoTW92ZSApO1xuXHRcdFx0d2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoICd0b3VjaGVuZCcsIG9uVG91Y2hFbmQgKTtcblx0XHR9O1xuXG5cdFx0Ly8gTW91c2Ugd2hlZWxcblx0XHQvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuXHRcdC8vIFdlIGhhdmUgdG8gdXNlIGEgZGVib3VuY2VkIGZ1bmN0aW9uIHRvIGNhbGwgb25GaW5pc2hDaGFuZ2UgYmVjYXVzZVxuXHRcdC8vIHRoZXJlJ3Mgbm8gd2F5IHRvIHRlbGwgd2hlbiB0aGUgdXNlciBpcyBcImRvbmVcIiBtb3VzZS13aGVlbGluZy5cblx0XHRjb25zdCBjYWxsT25GaW5pc2hDaGFuZ2UgPSB0aGlzLl9jYWxsT25GaW5pc2hDaGFuZ2UuYmluZCggdGhpcyApO1xuXHRcdGNvbnN0IFdIRUVMX0RFQk9VTkNFX1RJTUUgPSA0MDA7XG5cdFx0bGV0IHdoZWVsRmluaXNoQ2hhbmdlVGltZW91dDtcblxuXHRcdGNvbnN0IG9uV2hlZWwgPSBlID0+IHtcblxuXHRcdFx0Ly8gaWdub3JlIHZlcnRpY2FsIHdoZWVscyBpZiB0aGVyZSdzIGEgc2Nyb2xsYmFyXG5cdFx0XHRjb25zdCBpc1ZlcnRpY2FsID0gTWF0aC5hYnMoIGUuZGVsdGFYICkgPCBNYXRoLmFicyggZS5kZWx0YVkgKTtcblx0XHRcdGlmICggaXNWZXJ0aWNhbCAmJiB0aGlzLl9oYXNTY3JvbGxCYXIgKSByZXR1cm47XG5cblx0XHRcdGUucHJldmVudERlZmF1bHQoKTtcblxuXHRcdFx0Ly8gc2V0IHZhbHVlXG5cdFx0XHRjb25zdCBkZWx0YSA9IHRoaXMuX25vcm1hbGl6ZU1vdXNlV2hlZWwoIGUgKSAqIHRoaXMuX3N0ZXA7XG5cdFx0XHR0aGlzLl9zbmFwQ2xhbXBTZXRWYWx1ZSggdGhpcy5nZXRWYWx1ZSgpICsgZGVsdGEgKTtcblxuXHRcdFx0Ly8gZm9yY2UgdGhlIGlucHV0IHRvIHVwZGF0ZURpc3BsYXkgd2hlbiBpdCdzIGZvY3VzZWRcblx0XHRcdHRoaXMuJGlucHV0LnZhbHVlID0gdGhpcy5nZXRWYWx1ZSgpO1xuXG5cdFx0XHQvLyBkZWJvdW5jZSBvbkZpbmlzaENoYW5nZVxuXHRcdFx0Y2xlYXJUaW1lb3V0KCB3aGVlbEZpbmlzaENoYW5nZVRpbWVvdXQgKTtcblx0XHRcdHdoZWVsRmluaXNoQ2hhbmdlVGltZW91dCA9IHNldFRpbWVvdXQoIGNhbGxPbkZpbmlzaENoYW5nZSwgV0hFRUxfREVCT1VOQ0VfVElNRSApO1xuXG5cdFx0fTtcblxuXHRcdHRoaXMuJHNsaWRlci5hZGRFdmVudExpc3RlbmVyKCAnbW91c2Vkb3duJywgbW91c2VEb3duICk7XG5cdFx0dGhpcy4kc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoICd0b3VjaHN0YXJ0Jywgb25Ub3VjaFN0YXJ0LCB7IHBhc3NpdmU6IGZhbHNlIH0gKTtcblx0XHR0aGlzLiRzbGlkZXIuYWRkRXZlbnRMaXN0ZW5lciggJ3doZWVsJywgb25XaGVlbCwgeyBwYXNzaXZlOiBmYWxzZSB9ICk7XG5cblx0fVxuXG5cdF9zZXREcmFnZ2luZ1N0eWxlKCBhY3RpdmUsIGF4aXMgPSAnaG9yaXpvbnRhbCcgKSB7XG5cdFx0aWYgKCB0aGlzLiRzbGlkZXIgKSB7XG5cdFx0XHR0aGlzLiRzbGlkZXIuY2xhc3NMaXN0LnRvZ2dsZSggJ2FjdGl2ZScsIGFjdGl2ZSApO1xuXHRcdH1cblx0XHRkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC50b2dnbGUoICdsaWwtZ3VpLWRyYWdnaW5nJywgYWN0aXZlICk7XG5cdFx0ZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QudG9nZ2xlKCBgbGlsLWd1aS0ke2F4aXN9YCwgYWN0aXZlICk7XG5cdH1cblxuXHRfZ2V0SW1wbGljaXRTdGVwKCkge1xuXG5cdFx0aWYgKCB0aGlzLl9oYXNNaW4gJiYgdGhpcy5faGFzTWF4ICkge1xuXHRcdFx0cmV0dXJuICggdGhpcy5fbWF4IC0gdGhpcy5fbWluICkgLyAxMDAwO1xuXHRcdH1cblxuXHRcdHJldHVybiAwLjE7XG5cblx0fVxuXG5cdF9vblVwZGF0ZU1pbk1heCgpIHtcblxuXHRcdGlmICggIXRoaXMuX2hhc1NsaWRlciAmJiB0aGlzLl9oYXNNaW4gJiYgdGhpcy5faGFzTWF4ICkge1xuXG5cdFx0XHQvLyBJZiB0aGlzIGlzIHRoZSBmaXJzdCB0aW1lIHdlJ3JlIGhlYXJpbmcgYWJvdXQgbWluIGFuZCBtYXhcblx0XHRcdC8vIGFuZCB3ZSBoYXZlbid0IGV4cGxpY2l0bHkgc3RhdGVkIHdoYXQgb3VyIHN0ZXAgaXMsIGxldCdzXG5cdFx0XHQvLyB1cGRhdGUgdGhhdCB0b28uXG5cdFx0XHRpZiAoICF0aGlzLl9zdGVwRXhwbGljaXQgKSB7XG5cdFx0XHRcdHRoaXMuc3RlcCggdGhpcy5fZ2V0SW1wbGljaXRTdGVwKCksIGZhbHNlICk7XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMuX2luaXRTbGlkZXIoKTtcblx0XHRcdHRoaXMudXBkYXRlRGlzcGxheSgpO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRfbm9ybWFsaXplTW91c2VXaGVlbCggZSApIHtcblxuXHRcdGxldCB7IGRlbHRhWCwgZGVsdGFZIH0gPSBlO1xuXG5cdFx0Ly8gU2FmYXJpIGFuZCBDaHJvbWUgcmVwb3J0IHdlaXJkIG5vbi1pbnRlZ3JhbCB2YWx1ZXMgZm9yIGEgbm90Y2hlZCB3aGVlbCxcblx0XHQvLyBidXQgc3RpbGwgZXhwb3NlIGFjdHVhbCBsaW5lcyBzY3JvbGxlZCB2aWEgd2hlZWxEZWx0YS4gTm90Y2hlZCB3aGVlbHNcblx0XHQvLyBzaG91bGQgYmVoYXZlIHRoZSBzYW1lIHdheSBhcyBhcnJvdyBrZXlzLlxuXHRcdGlmICggTWF0aC5mbG9vciggZS5kZWx0YVkgKSAhPT0gZS5kZWx0YVkgJiYgZS53aGVlbERlbHRhICkge1xuXHRcdFx0ZGVsdGFYID0gMDtcblx0XHRcdGRlbHRhWSA9IC1lLndoZWVsRGVsdGEgLyAxMjA7XG5cdFx0XHRkZWx0YVkgKj0gdGhpcy5fc3RlcEV4cGxpY2l0ID8gMSA6IDEwO1xuXHRcdH1cblxuXHRcdGNvbnN0IHdoZWVsID0gZGVsdGFYICsgLWRlbHRhWTtcblxuXHRcdHJldHVybiB3aGVlbDtcblxuXHR9XG5cblx0X2Fycm93S2V5TXVsdGlwbGllciggZSApIHtcblxuXHRcdGxldCBtdWx0ID0gdGhpcy5fc3RlcEV4cGxpY2l0ID8gMSA6IDEwO1xuXG5cdFx0aWYgKCBlLnNoaWZ0S2V5ICkge1xuXHRcdFx0bXVsdCAqPSAxMDtcblx0XHR9IGVsc2UgaWYgKCBlLmFsdEtleSApIHtcblx0XHRcdG11bHQgLz0gMTA7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIG11bHQ7XG5cblx0fVxuXG5cdF9zbmFwKCB2YWx1ZSApIHtcblxuXHRcdC8vIE1ha2UgdGhlIHN0ZXBzIFwic3RhcnRcIiBhdCBtaW4gb3IgbWF4LlxuXHRcdGxldCBvZmZzZXQgPSAwO1xuXHRcdGlmICggdGhpcy5faGFzTWluICkge1xuXHRcdFx0b2Zmc2V0ID0gdGhpcy5fbWluO1xuXHRcdH0gZWxzZSBpZiAoIHRoaXMuX2hhc01heCApIHtcblx0XHRcdG9mZnNldCA9IHRoaXMuX21heDtcblx0XHR9XG5cblx0XHR2YWx1ZSAtPSBvZmZzZXQ7XG5cblx0XHR2YWx1ZSA9IE1hdGgucm91bmQoIHZhbHVlIC8gdGhpcy5fc3RlcCApICogdGhpcy5fc3RlcDtcblxuXHRcdHZhbHVlICs9IG9mZnNldDtcblxuXHRcdC8vIFVzZWQgdG8gcHJldmVudCBcImZseWF3YXlcIiBkZWNpbWFscyBsaWtlIDEuMDAwMDAwMDAwMDAwMDFcblx0XHR2YWx1ZSA9IHBhcnNlRmxvYXQoIHZhbHVlLnRvUHJlY2lzaW9uKCAxNSApICk7XG5cblx0XHRyZXR1cm4gdmFsdWU7XG5cblx0fVxuXG5cdF9jbGFtcCggdmFsdWUgKSB7XG5cdFx0Ly8gZWl0aGVyIGNvbmRpdGlvbiBpcyBmYWxzZSBpZiBtaW4gb3IgbWF4IGlzIHVuZGVmaW5lZFxuXHRcdGlmICggdmFsdWUgPCB0aGlzLl9taW4gKSB2YWx1ZSA9IHRoaXMuX21pbjtcblx0XHRpZiAoIHZhbHVlID4gdGhpcy5fbWF4ICkgdmFsdWUgPSB0aGlzLl9tYXg7XG5cdFx0cmV0dXJuIHZhbHVlO1xuXHR9XG5cblx0X3NuYXBDbGFtcFNldFZhbHVlKCB2YWx1ZSApIHtcblx0XHR0aGlzLnNldFZhbHVlKCB0aGlzLl9jbGFtcCggdGhpcy5fc25hcCggdmFsdWUgKSApICk7XG5cdH1cblxuXHRnZXQgX2hhc1Njcm9sbEJhcigpIHtcblx0XHRjb25zdCByb290ID0gdGhpcy5wYXJlbnQucm9vdC4kY2hpbGRyZW47XG5cdFx0cmV0dXJuIHJvb3Quc2Nyb2xsSGVpZ2h0ID4gcm9vdC5jbGllbnRIZWlnaHQ7XG5cdH1cblxuXHRnZXQgX2hhc01pbigpIHtcblx0XHRyZXR1cm4gdGhpcy5fbWluICE9PSB1bmRlZmluZWQ7XG5cdH1cblxuXHRnZXQgX2hhc01heCgpIHtcblx0XHRyZXR1cm4gdGhpcy5fbWF4ICE9PSB1bmRlZmluZWQ7XG5cdH1cblxufVxuXG5jbGFzcyBPcHRpb25Db250cm9sbGVyIGV4dGVuZHMgQ29udHJvbGxlciB7XG5cblx0Y29uc3RydWN0b3IoIHBhcmVudCwgb2JqZWN0LCBwcm9wZXJ0eSwgb3B0aW9ucyApIHtcblxuXHRcdHN1cGVyKCBwYXJlbnQsIG9iamVjdCwgcHJvcGVydHksICdvcHRpb24nICk7XG5cblx0XHR0aGlzLiRzZWxlY3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCAnc2VsZWN0JyApO1xuXHRcdHRoaXMuJHNlbGVjdC5zZXRBdHRyaWJ1dGUoICdhcmlhLWxhYmVsbGVkYnknLCB0aGlzLiRuYW1lLmlkICk7XG5cblx0XHR0aGlzLiRkaXNwbGF5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCggJ2RpdicgKTtcblx0XHR0aGlzLiRkaXNwbGF5LmNsYXNzTGlzdC5hZGQoICdkaXNwbGF5JyApO1xuXG5cdFx0dGhpcy4kc2VsZWN0LmFkZEV2ZW50TGlzdGVuZXIoICdjaGFuZ2UnLCAoKSA9PiB7XG5cdFx0XHR0aGlzLnNldFZhbHVlKCB0aGlzLl92YWx1ZXNbIHRoaXMuJHNlbGVjdC5zZWxlY3RlZEluZGV4IF0gKTtcblx0XHRcdHRoaXMuX2NhbGxPbkZpbmlzaENoYW5nZSgpO1xuXHRcdH0gKTtcblxuXHRcdHRoaXMuJHNlbGVjdC5hZGRFdmVudExpc3RlbmVyKCAnZm9jdXMnLCAoKSA9PiB7XG5cdFx0XHR0aGlzLiRkaXNwbGF5LmNsYXNzTGlzdC5hZGQoICdmb2N1cycgKTtcblx0XHR9ICk7XG5cblx0XHR0aGlzLiRzZWxlY3QuYWRkRXZlbnRMaXN0ZW5lciggJ2JsdXInLCAoKSA9PiB7XG5cdFx0XHR0aGlzLiRkaXNwbGF5LmNsYXNzTGlzdC5yZW1vdmUoICdmb2N1cycgKTtcblx0XHR9ICk7XG5cblx0XHR0aGlzLiR3aWRnZXQuYXBwZW5kQ2hpbGQoIHRoaXMuJHNlbGVjdCApO1xuXHRcdHRoaXMuJHdpZGdldC5hcHBlbmRDaGlsZCggdGhpcy4kZGlzcGxheSApO1xuXG5cdFx0dGhpcy4kZGlzYWJsZSA9IHRoaXMuJHNlbGVjdDtcblxuXHRcdHRoaXMub3B0aW9ucyggb3B0aW9ucyApO1xuXG5cdH1cblxuXHRvcHRpb25zKCBvcHRpb25zICkge1xuXG5cdFx0dGhpcy5fdmFsdWVzID0gQXJyYXkuaXNBcnJheSggb3B0aW9ucyApID8gb3B0aW9ucyA6IE9iamVjdC52YWx1ZXMoIG9wdGlvbnMgKTtcblx0XHR0aGlzLl9uYW1lcyA9IEFycmF5LmlzQXJyYXkoIG9wdGlvbnMgKSA/IG9wdGlvbnMgOiBPYmplY3Qua2V5cyggb3B0aW9ucyApO1xuXG5cdFx0dGhpcy4kc2VsZWN0LnJlcGxhY2VDaGlsZHJlbigpO1xuXG5cdFx0dGhpcy5fbmFtZXMuZm9yRWFjaCggbmFtZSA9PiB7XG5cdFx0XHRjb25zdCAkb3B0aW9uID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCggJ29wdGlvbicgKTtcblx0XHRcdCRvcHRpb24udGV4dENvbnRlbnQgPSBuYW1lO1xuXHRcdFx0dGhpcy4kc2VsZWN0LmFwcGVuZENoaWxkKCAkb3B0aW9uICk7XG5cdFx0fSApO1xuXG5cdFx0dGhpcy51cGRhdGVEaXNwbGF5KCk7XG5cblx0XHRyZXR1cm4gdGhpcztcblxuXHR9XG5cblx0dXBkYXRlRGlzcGxheSgpIHtcblx0XHRjb25zdCB2YWx1ZSA9IHRoaXMuZ2V0VmFsdWUoKTtcblx0XHRjb25zdCBpbmRleCA9IHRoaXMuX3ZhbHVlcy5pbmRleE9mKCB2YWx1ZSApO1xuXHRcdHRoaXMuJHNlbGVjdC5zZWxlY3RlZEluZGV4ID0gaW5kZXg7XG5cdFx0dGhpcy4kZGlzcGxheS50ZXh0Q29udGVudCA9IGluZGV4ID09PSAtMSA/IHZhbHVlIDogdGhpcy5fbmFtZXNbIGluZGV4IF07XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxufVxuXG5jbGFzcyBTdHJpbmdDb250cm9sbGVyIGV4dGVuZHMgQ29udHJvbGxlciB7XG5cblx0Y29uc3RydWN0b3IoIHBhcmVudCwgb2JqZWN0LCBwcm9wZXJ0eSApIHtcblxuXHRcdHN1cGVyKCBwYXJlbnQsIG9iamVjdCwgcHJvcGVydHksICdzdHJpbmcnICk7XG5cblx0XHR0aGlzLiRpbnB1dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoICdpbnB1dCcgKTtcblx0XHR0aGlzLiRpbnB1dC5zZXRBdHRyaWJ1dGUoICd0eXBlJywgJ3RleHQnICk7XG5cdFx0dGhpcy4kaW5wdXQuc2V0QXR0cmlidXRlKCAnc3BlbGxjaGVjaycsICdmYWxzZScgKTtcblx0XHR0aGlzLiRpbnB1dC5zZXRBdHRyaWJ1dGUoICdhcmlhLWxhYmVsbGVkYnknLCB0aGlzLiRuYW1lLmlkICk7XG5cblx0XHR0aGlzLiRpbnB1dC5hZGRFdmVudExpc3RlbmVyKCAnaW5wdXQnLCAoKSA9PiB7XG5cdFx0XHR0aGlzLnNldFZhbHVlKCB0aGlzLiRpbnB1dC52YWx1ZSApO1xuXHRcdH0gKTtcblxuXHRcdHRoaXMuJGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoICdrZXlkb3duJywgZSA9PiB7XG5cdFx0XHRpZiAoIGUuY29kZSA9PT0gJ0VudGVyJyApIHtcblx0XHRcdFx0dGhpcy4kaW5wdXQuYmx1cigpO1xuXHRcdFx0fVxuXHRcdH0gKTtcblxuXHRcdHRoaXMuJGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoICdibHVyJywgKCkgPT4ge1xuXHRcdFx0dGhpcy5fY2FsbE9uRmluaXNoQ2hhbmdlKCk7XG5cdFx0fSApO1xuXG5cdFx0dGhpcy4kd2lkZ2V0LmFwcGVuZENoaWxkKCB0aGlzLiRpbnB1dCApO1xuXG5cdFx0dGhpcy4kZGlzYWJsZSA9IHRoaXMuJGlucHV0O1xuXG5cdFx0dGhpcy51cGRhdGVEaXNwbGF5KCk7XG5cblx0fVxuXG5cdHVwZGF0ZURpc3BsYXkoKSB7XG5cdFx0dGhpcy4kaW5wdXQudmFsdWUgPSB0aGlzLmdldFZhbHVlKCk7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxufVxuXG52YXIgc3R5bGVzaGVldCA9IGAubGlsLWd1aSB7XG4gIGZvbnQtZmFtaWx5OiB2YXIoLS1mb250LWZhbWlseSk7XG4gIGZvbnQtc2l6ZTogdmFyKC0tZm9udC1zaXplKTtcbiAgbGluZS1oZWlnaHQ6IDE7XG4gIGZvbnQtd2VpZ2h0OiBub3JtYWw7XG4gIGZvbnQtc3R5bGU6IG5vcm1hbDtcbiAgdGV4dC1hbGlnbjogbGVmdDtcbiAgY29sb3I6IHZhcigtLXRleHQtY29sb3IpO1xuICB1c2VyLXNlbGVjdDogbm9uZTtcbiAgLXdlYmtpdC11c2VyLXNlbGVjdDogbm9uZTtcbiAgdG91Y2gtYWN0aW9uOiBtYW5pcHVsYXRpb247XG4gIC0tYmFja2dyb3VuZC1jb2xvcjogIzFmMWYxZjtcbiAgLS10ZXh0LWNvbG9yOiAjZWJlYmViO1xuICAtLXRpdGxlLWJhY2tncm91bmQtY29sb3I6ICMxMTExMTE7XG4gIC0tdGl0bGUtdGV4dC1jb2xvcjogI2ViZWJlYjtcbiAgLS13aWRnZXQtY29sb3I6ICM0MjQyNDI7XG4gIC0taG92ZXItY29sb3I6ICM0ZjRmNGY7XG4gIC0tZm9jdXMtY29sb3I6ICM1OTU5NTk7XG4gIC0tbnVtYmVyLWNvbG9yOiAjMmNjOWZmO1xuICAtLXN0cmluZy1jb2xvcjogI2EyZGIzYztcbiAgLS1mb250LXNpemU6IDExcHg7XG4gIC0taW5wdXQtZm9udC1zaXplOiAxMXB4O1xuICAtLWZvbnQtZmFtaWx5OiAtYXBwbGUtc3lzdGVtLCBCbGlua01hY1N5c3RlbUZvbnQsIFwiU2Vnb2UgVUlcIiwgUm9ib3RvLCBBcmlhbCwgc2Fucy1zZXJpZjtcbiAgLS1mb250LWZhbWlseS1tb25vOiBNZW5sbywgTW9uYWNvLCBDb25zb2xhcywgXCJEcm9pZCBTYW5zIE1vbm9cIiwgbW9ub3NwYWNlO1xuICAtLXBhZGRpbmc6IDRweDtcbiAgLS1zcGFjaW5nOiA0cHg7XG4gIC0td2lkZ2V0LWhlaWdodDogMjBweDtcbiAgLS10aXRsZS1oZWlnaHQ6IGNhbGModmFyKC0td2lkZ2V0LWhlaWdodCkgKyB2YXIoLS1zcGFjaW5nKSAqIDEuMjUpO1xuICAtLW5hbWUtd2lkdGg6IDQ1JTtcbiAgLS1zbGlkZXIta25vYi13aWR0aDogMnB4O1xuICAtLXNsaWRlci1pbnB1dC13aWR0aDogMjclO1xuICAtLWNvbG9yLWlucHV0LXdpZHRoOiAyNyU7XG4gIC0tc2xpZGVyLWlucHV0LW1pbi13aWR0aDogNDVweDtcbiAgLS1jb2xvci1pbnB1dC1taW4td2lkdGg6IDQ1cHg7XG4gIC0tZm9sZGVyLWluZGVudDogN3B4O1xuICAtLXdpZGdldC1wYWRkaW5nOiAwIDAgMCAzcHg7XG4gIC0td2lkZ2V0LWJvcmRlci1yYWRpdXM6IDJweDtcbiAgLS1jaGVja2JveC1zaXplOiBjYWxjKDAuNzUgKiB2YXIoLS13aWRnZXQtaGVpZ2h0KSk7XG4gIC0tc2Nyb2xsYmFyLXdpZHRoOiA1cHg7XG59XG4ubGlsLWd1aSwgLmxpbC1ndWkgKiB7XG4gIGJveC1zaXppbmc6IGJvcmRlci1ib3g7XG4gIG1hcmdpbjogMDtcbiAgcGFkZGluZzogMDtcbn1cbi5saWwtZ3VpLnJvb3Qge1xuICB3aWR0aDogdmFyKC0td2lkdGgsIDI0NXB4KTtcbiAgZGlzcGxheTogZmxleDtcbiAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgYmFja2dyb3VuZDogdmFyKC0tYmFja2dyb3VuZC1jb2xvcik7XG59XG4ubGlsLWd1aS5yb290ID4gLnRpdGxlIHtcbiAgYmFja2dyb3VuZDogdmFyKC0tdGl0bGUtYmFja2dyb3VuZC1jb2xvcik7XG4gIGNvbG9yOiB2YXIoLS10aXRsZS10ZXh0LWNvbG9yKTtcbn1cbi5saWwtZ3VpLnJvb3QgPiAuY2hpbGRyZW4ge1xuICBvdmVyZmxvdy14OiBoaWRkZW47XG4gIG92ZXJmbG93LXk6IGF1dG87XG59XG4ubGlsLWd1aS5yb290ID4gLmNoaWxkcmVuOjotd2Via2l0LXNjcm9sbGJhciB7XG4gIHdpZHRoOiB2YXIoLS1zY3JvbGxiYXItd2lkdGgpO1xuICBoZWlnaHQ6IHZhcigtLXNjcm9sbGJhci13aWR0aCk7XG4gIGJhY2tncm91bmQ6IHZhcigtLWJhY2tncm91bmQtY29sb3IpO1xufVxuLmxpbC1ndWkucm9vdCA+IC5jaGlsZHJlbjo6LXdlYmtpdC1zY3JvbGxiYXItdGh1bWIge1xuICBib3JkZXItcmFkaXVzOiB2YXIoLS1zY3JvbGxiYXItd2lkdGgpO1xuICBiYWNrZ3JvdW5kOiB2YXIoLS1mb2N1cy1jb2xvcik7XG59XG5AbWVkaWEgKHBvaW50ZXI6IGNvYXJzZSkge1xuICAubGlsLWd1aS5hbGxvdy10b3VjaC1zdHlsZXMsIC5saWwtZ3VpLmFsbG93LXRvdWNoLXN0eWxlcyAubGlsLWd1aSB7XG4gICAgLS13aWRnZXQtaGVpZ2h0OiAyOHB4O1xuICAgIC0tcGFkZGluZzogNnB4O1xuICAgIC0tc3BhY2luZzogNnB4O1xuICAgIC0tZm9udC1zaXplOiAxM3B4O1xuICAgIC0taW5wdXQtZm9udC1zaXplOiAxNnB4O1xuICAgIC0tZm9sZGVyLWluZGVudDogMTBweDtcbiAgICAtLXNjcm9sbGJhci13aWR0aDogN3B4O1xuICAgIC0tc2xpZGVyLWlucHV0LW1pbi13aWR0aDogNTBweDtcbiAgICAtLWNvbG9yLWlucHV0LW1pbi13aWR0aDogNjVweDtcbiAgfVxufVxuLmxpbC1ndWkuZm9yY2UtdG91Y2gtc3R5bGVzLCAubGlsLWd1aS5mb3JjZS10b3VjaC1zdHlsZXMgLmxpbC1ndWkge1xuICAtLXdpZGdldC1oZWlnaHQ6IDI4cHg7XG4gIC0tcGFkZGluZzogNnB4O1xuICAtLXNwYWNpbmc6IDZweDtcbiAgLS1mb250LXNpemU6IDEzcHg7XG4gIC0taW5wdXQtZm9udC1zaXplOiAxNnB4O1xuICAtLWZvbGRlci1pbmRlbnQ6IDEwcHg7XG4gIC0tc2Nyb2xsYmFyLXdpZHRoOiA3cHg7XG4gIC0tc2xpZGVyLWlucHV0LW1pbi13aWR0aDogNTBweDtcbiAgLS1jb2xvci1pbnB1dC1taW4td2lkdGg6IDY1cHg7XG59XG4ubGlsLWd1aS5hdXRvUGxhY2Uge1xuICBtYXgtaGVpZ2h0OiAxMDAlO1xuICBwb3NpdGlvbjogZml4ZWQ7XG4gIHRvcDogMDtcbiAgcmlnaHQ6IDE1cHg7XG4gIHotaW5kZXg6IDEwMDE7XG59XG5cbi5saWwtZ3VpIC5jb250cm9sbGVyIHtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgcGFkZGluZzogMCB2YXIoLS1wYWRkaW5nKTtcbiAgbWFyZ2luOiB2YXIoLS1zcGFjaW5nKSAwO1xufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIuZGlzYWJsZWQge1xuICBvcGFjaXR5OiAwLjU7XG59XG4ubGlsLWd1aSAuY29udHJvbGxlci5kaXNhYmxlZCwgLmxpbC1ndWkgLmNvbnRyb2xsZXIuZGlzYWJsZWQgKiB7XG4gIHBvaW50ZXItZXZlbnRzOiBub25lICFpbXBvcnRhbnQ7XG59XG4ubGlsLWd1aSAuY29udHJvbGxlciA+IC5uYW1lIHtcbiAgbWluLXdpZHRoOiB2YXIoLS1uYW1lLXdpZHRoKTtcbiAgZmxleC1zaHJpbms6IDA7XG4gIHdoaXRlLXNwYWNlOiBwcmU7XG4gIHBhZGRpbmctcmlnaHQ6IHZhcigtLXNwYWNpbmcpO1xuICBsaW5lLWhlaWdodDogdmFyKC0td2lkZ2V0LWhlaWdodCk7XG59XG4ubGlsLWd1aSAuY29udHJvbGxlciAud2lkZ2V0IHtcbiAgcG9zaXRpb246IHJlbGF0aXZlO1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICB3aWR0aDogMTAwJTtcbiAgbWluLWhlaWdodDogdmFyKC0td2lkZ2V0LWhlaWdodCk7XG59XG4ubGlsLWd1aSAuY29udHJvbGxlci5zdHJpbmcgaW5wdXQge1xuICBjb2xvcjogdmFyKC0tc3RyaW5nLWNvbG9yKTtcbn1cbi5saWwtZ3VpIC5jb250cm9sbGVyLmJvb2xlYW4ge1xuICBjdXJzb3I6IHBvaW50ZXI7XG59XG4ubGlsLWd1aSAuY29udHJvbGxlci5jb2xvciAuZGlzcGxheSB7XG4gIHdpZHRoOiAxMDAlO1xuICBoZWlnaHQ6IHZhcigtLXdpZGdldC1oZWlnaHQpO1xuICBib3JkZXItcmFkaXVzOiB2YXIoLS13aWRnZXQtYm9yZGVyLXJhZGl1cyk7XG4gIHBvc2l0aW9uOiByZWxhdGl2ZTtcbn1cbkBtZWRpYSAoaG92ZXI6IGhvdmVyKSB7XG4gIC5saWwtZ3VpIC5jb250cm9sbGVyLmNvbG9yIC5kaXNwbGF5OmhvdmVyOmJlZm9yZSB7XG4gICAgY29udGVudDogXCIgXCI7XG4gICAgZGlzcGxheTogYmxvY2s7XG4gICAgcG9zaXRpb246IGFic29sdXRlO1xuICAgIGJvcmRlci1yYWRpdXM6IHZhcigtLXdpZGdldC1ib3JkZXItcmFkaXVzKTtcbiAgICBib3JkZXI6IDFweCBzb2xpZCAjZmZmOTtcbiAgICB0b3A6IDA7XG4gICAgcmlnaHQ6IDA7XG4gICAgYm90dG9tOiAwO1xuICAgIGxlZnQ6IDA7XG4gIH1cbn1cbi5saWwtZ3VpIC5jb250cm9sbGVyLmNvbG9yIGlucHV0W3R5cGU9Y29sb3JdIHtcbiAgb3BhY2l0eTogMDtcbiAgd2lkdGg6IDEwMCU7XG4gIGhlaWdodDogMTAwJTtcbiAgY3Vyc29yOiBwb2ludGVyO1xufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIuY29sb3IgaW5wdXRbdHlwZT10ZXh0XSB7XG4gIG1hcmdpbi1sZWZ0OiB2YXIoLS1zcGFjaW5nKTtcbiAgZm9udC1mYW1pbHk6IHZhcigtLWZvbnQtZmFtaWx5LW1vbm8pO1xuICBtaW4td2lkdGg6IHZhcigtLWNvbG9yLWlucHV0LW1pbi13aWR0aCk7XG4gIHdpZHRoOiB2YXIoLS1jb2xvci1pbnB1dC13aWR0aCk7XG4gIGZsZXgtc2hyaW5rOiAwO1xufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIub3B0aW9uIHNlbGVjdCB7XG4gIG9wYWNpdHk6IDA7XG4gIHBvc2l0aW9uOiBhYnNvbHV0ZTtcbiAgd2lkdGg6IDEwMCU7XG4gIG1heC13aWR0aDogMTAwJTtcbn1cbi5saWwtZ3VpIC5jb250cm9sbGVyLm9wdGlvbiAuZGlzcGxheSB7XG4gIHBvc2l0aW9uOiByZWxhdGl2ZTtcbiAgcG9pbnRlci1ldmVudHM6IG5vbmU7XG4gIGJvcmRlci1yYWRpdXM6IHZhcigtLXdpZGdldC1ib3JkZXItcmFkaXVzKTtcbiAgaGVpZ2h0OiB2YXIoLS13aWRnZXQtaGVpZ2h0KTtcbiAgbGluZS1oZWlnaHQ6IHZhcigtLXdpZGdldC1oZWlnaHQpO1xuICBtYXgtd2lkdGg6IDEwMCU7XG4gIG92ZXJmbG93OiBoaWRkZW47XG4gIHdvcmQtYnJlYWs6IGJyZWFrLWFsbDtcbiAgcGFkZGluZy1sZWZ0OiAwLjU1ZW07XG4gIHBhZGRpbmctcmlnaHQ6IDEuNzVlbTtcbiAgYmFja2dyb3VuZDogdmFyKC0td2lkZ2V0LWNvbG9yKTtcbn1cbkBtZWRpYSAoaG92ZXI6IGhvdmVyKSB7XG4gIC5saWwtZ3VpIC5jb250cm9sbGVyLm9wdGlvbiAuZGlzcGxheS5mb2N1cyB7XG4gICAgYmFja2dyb3VuZDogdmFyKC0tZm9jdXMtY29sb3IpO1xuICB9XG59XG4ubGlsLWd1aSAuY29udHJvbGxlci5vcHRpb24gLmRpc3BsYXkuYWN0aXZlIHtcbiAgYmFja2dyb3VuZDogdmFyKC0tZm9jdXMtY29sb3IpO1xufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIub3B0aW9uIC5kaXNwbGF5OmFmdGVyIHtcbiAgZm9udC1mYW1pbHk6IFwibGlsLWd1aVwiO1xuICBjb250ZW50OiBcIuKGlVwiO1xuICBwb3NpdGlvbjogYWJzb2x1dGU7XG4gIHRvcDogMDtcbiAgcmlnaHQ6IDA7XG4gIGJvdHRvbTogMDtcbiAgcGFkZGluZy1yaWdodDogMC4zNzVlbTtcbn1cbi5saWwtZ3VpIC5jb250cm9sbGVyLm9wdGlvbiAud2lkZ2V0LFxuLmxpbC1ndWkgLmNvbnRyb2xsZXIub3B0aW9uIHNlbGVjdCB7XG4gIGN1cnNvcjogcG9pbnRlcjtcbn1cbkBtZWRpYSAoaG92ZXI6IGhvdmVyKSB7XG4gIC5saWwtZ3VpIC5jb250cm9sbGVyLm9wdGlvbiAud2lkZ2V0OmhvdmVyIC5kaXNwbGF5IHtcbiAgICBiYWNrZ3JvdW5kOiB2YXIoLS1ob3Zlci1jb2xvcik7XG4gIH1cbn1cbi5saWwtZ3VpIC5jb250cm9sbGVyLm51bWJlciBpbnB1dCB7XG4gIGNvbG9yOiB2YXIoLS1udW1iZXItY29sb3IpO1xufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIubnVtYmVyLmhhc1NsaWRlciBpbnB1dCB7XG4gIG1hcmdpbi1sZWZ0OiB2YXIoLS1zcGFjaW5nKTtcbiAgd2lkdGg6IHZhcigtLXNsaWRlci1pbnB1dC13aWR0aCk7XG4gIG1pbi13aWR0aDogdmFyKC0tc2xpZGVyLWlucHV0LW1pbi13aWR0aCk7XG4gIGZsZXgtc2hyaW5rOiAwO1xufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIubnVtYmVyIC5zbGlkZXIge1xuICB3aWR0aDogMTAwJTtcbiAgaGVpZ2h0OiB2YXIoLS13aWRnZXQtaGVpZ2h0KTtcbiAgYmFja2dyb3VuZDogdmFyKC0td2lkZ2V0LWNvbG9yKTtcbiAgYm9yZGVyLXJhZGl1czogdmFyKC0td2lkZ2V0LWJvcmRlci1yYWRpdXMpO1xuICBwYWRkaW5nLXJpZ2h0OiB2YXIoLS1zbGlkZXIta25vYi13aWR0aCk7XG4gIG92ZXJmbG93OiBoaWRkZW47XG4gIGN1cnNvcjogZXctcmVzaXplO1xuICB0b3VjaC1hY3Rpb246IHBhbi15O1xufVxuQG1lZGlhIChob3ZlcjogaG92ZXIpIHtcbiAgLmxpbC1ndWkgLmNvbnRyb2xsZXIubnVtYmVyIC5zbGlkZXI6aG92ZXIge1xuICAgIGJhY2tncm91bmQ6IHZhcigtLWhvdmVyLWNvbG9yKTtcbiAgfVxufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIubnVtYmVyIC5zbGlkZXIuYWN0aXZlIHtcbiAgYmFja2dyb3VuZDogdmFyKC0tZm9jdXMtY29sb3IpO1xufVxuLmxpbC1ndWkgLmNvbnRyb2xsZXIubnVtYmVyIC5zbGlkZXIuYWN0aXZlIC5maWxsIHtcbiAgb3BhY2l0eTogMC45NTtcbn1cbi5saWwtZ3VpIC5jb250cm9sbGVyLm51bWJlciAuZmlsbCB7XG4gIGhlaWdodDogMTAwJTtcbiAgYm9yZGVyLXJpZ2h0OiB2YXIoLS1zbGlkZXIta25vYi13aWR0aCkgc29saWQgdmFyKC0tbnVtYmVyLWNvbG9yKTtcbiAgYm94LXNpemluZzogY29udGVudC1ib3g7XG59XG5cbi5saWwtZ3VpLWRyYWdnaW5nIC5saWwtZ3VpIHtcbiAgLS1ob3Zlci1jb2xvcjogdmFyKC0td2lkZ2V0LWNvbG9yKTtcbn1cbi5saWwtZ3VpLWRyYWdnaW5nICoge1xuICBjdXJzb3I6IGV3LXJlc2l6ZSAhaW1wb3J0YW50O1xufVxuXG4ubGlsLWd1aS1kcmFnZ2luZy5saWwtZ3VpLXZlcnRpY2FsICoge1xuICBjdXJzb3I6IG5zLXJlc2l6ZSAhaW1wb3J0YW50O1xufVxuXG4ubGlsLWd1aSAudGl0bGUge1xuICBoZWlnaHQ6IHZhcigtLXRpdGxlLWhlaWdodCk7XG4gIGZvbnQtd2VpZ2h0OiA2MDA7XG4gIHBhZGRpbmc6IDAgdmFyKC0tcGFkZGluZyk7XG4gIHdpZHRoOiAxMDAlO1xuICB0ZXh0LWFsaWduOiBsZWZ0O1xuICBiYWNrZ3JvdW5kOiBub25lO1xuICB0ZXh0LWRlY29yYXRpb24tc2tpcDogb2JqZWN0cztcbn1cbi5saWwtZ3VpIC50aXRsZTpiZWZvcmUge1xuICBmb250LWZhbWlseTogXCJsaWwtZ3VpXCI7XG4gIGNvbnRlbnQ6IFwi4pa+XCI7XG4gIHBhZGRpbmctcmlnaHQ6IDJweDtcbiAgZGlzcGxheTogaW5saW5lLWJsb2NrO1xufVxuLmxpbC1ndWkgLnRpdGxlOmFjdGl2ZSB7XG4gIGJhY2tncm91bmQ6IHZhcigtLXRpdGxlLWJhY2tncm91bmQtY29sb3IpO1xuICBvcGFjaXR5OiAwLjc1O1xufVxuQG1lZGlhIChob3ZlcjogaG92ZXIpIHtcbiAgYm9keTpub3QoLmxpbC1ndWktZHJhZ2dpbmcpIC5saWwtZ3VpIC50aXRsZTpob3ZlciB7XG4gICAgYmFja2dyb3VuZDogdmFyKC0tdGl0bGUtYmFja2dyb3VuZC1jb2xvcik7XG4gICAgb3BhY2l0eTogMC44NTtcbiAgfVxuICAubGlsLWd1aSAudGl0bGU6Zm9jdXMge1xuICAgIHRleHQtZGVjb3JhdGlvbjogdW5kZXJsaW5lIHZhcigtLWZvY3VzLWNvbG9yKTtcbiAgfVxufVxuLmxpbC1ndWkucm9vdCA+IC50aXRsZTpmb2N1cyB7XG4gIHRleHQtZGVjb3JhdGlvbjogbm9uZSAhaW1wb3J0YW50O1xufVxuLmxpbC1ndWkuY2xvc2VkID4gLnRpdGxlOmJlZm9yZSB7XG4gIGNvbnRlbnQ6IFwi4pa4XCI7XG59XG4ubGlsLWd1aS5jbG9zZWQgPiAuY2hpbGRyZW4ge1xuICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoLTdweCk7XG4gIG9wYWNpdHk6IDA7XG59XG4ubGlsLWd1aS5jbG9zZWQ6bm90KC50cmFuc2l0aW9uKSA+IC5jaGlsZHJlbiB7XG4gIGRpc3BsYXk6IG5vbmU7XG59XG4ubGlsLWd1aS50cmFuc2l0aW9uID4gLmNoaWxkcmVuIHtcbiAgdHJhbnNpdGlvbi1kdXJhdGlvbjogMzAwbXM7XG4gIHRyYW5zaXRpb24tcHJvcGVydHk6IGhlaWdodCwgb3BhY2l0eSwgdHJhbnNmb3JtO1xuICB0cmFuc2l0aW9uLXRpbWluZy1mdW5jdGlvbjogY3ViaWMtYmV6aWVyKDAuMiwgMC42LCAwLjM1LCAxKTtcbiAgb3ZlcmZsb3c6IGhpZGRlbjtcbiAgcG9pbnRlci1ldmVudHM6IG5vbmU7XG59XG4ubGlsLWd1aSAuY2hpbGRyZW46ZW1wdHk6YmVmb3JlIHtcbiAgY29udGVudDogXCJFbXB0eVwiO1xuICBwYWRkaW5nOiAwIHZhcigtLXBhZGRpbmcpO1xuICBtYXJnaW46IHZhcigtLXNwYWNpbmcpIDA7XG4gIGRpc3BsYXk6IGJsb2NrO1xuICBoZWlnaHQ6IHZhcigtLXdpZGdldC1oZWlnaHQpO1xuICBmb250LXN0eWxlOiBpdGFsaWM7XG4gIGxpbmUtaGVpZ2h0OiB2YXIoLS13aWRnZXQtaGVpZ2h0KTtcbiAgb3BhY2l0eTogMC41O1xufVxuLmxpbC1ndWkucm9vdCA+IC5jaGlsZHJlbiA+IC5saWwtZ3VpID4gLnRpdGxlIHtcbiAgYm9yZGVyOiAwIHNvbGlkIHZhcigtLXdpZGdldC1jb2xvcik7XG4gIGJvcmRlci13aWR0aDogMXB4IDA7XG4gIHRyYW5zaXRpb246IGJvcmRlci1jb2xvciAzMDBtcztcbn1cbi5saWwtZ3VpLnJvb3QgPiAuY2hpbGRyZW4gPiAubGlsLWd1aS5jbG9zZWQgPiAudGl0bGUge1xuICBib3JkZXItYm90dG9tLWNvbG9yOiB0cmFuc3BhcmVudDtcbn1cbi5saWwtZ3VpICsgLmNvbnRyb2xsZXIge1xuICBib3JkZXItdG9wOiAxcHggc29saWQgdmFyKC0td2lkZ2V0LWNvbG9yKTtcbiAgbWFyZ2luLXRvcDogMDtcbiAgcGFkZGluZy10b3A6IHZhcigtLXNwYWNpbmcpO1xufVxuLmxpbC1ndWkgLmxpbC1ndWkgLmxpbC1ndWkgPiAudGl0bGUge1xuICBib3JkZXI6IG5vbmU7XG59XG4ubGlsLWd1aSAubGlsLWd1aSAubGlsLWd1aSA+IC5jaGlsZHJlbiB7XG4gIGJvcmRlcjogbm9uZTtcbiAgbWFyZ2luLWxlZnQ6IHZhcigtLWZvbGRlci1pbmRlbnQpO1xuICBib3JkZXItbGVmdDogMnB4IHNvbGlkIHZhcigtLXdpZGdldC1jb2xvcik7XG59XG4ubGlsLWd1aSAubGlsLWd1aSAuY29udHJvbGxlciB7XG4gIGJvcmRlcjogbm9uZTtcbn1cblxuLmxpbC1ndWkgbGFiZWwsIC5saWwtZ3VpIGlucHV0LCAubGlsLWd1aSBidXR0b24ge1xuICAtd2Via2l0LXRhcC1oaWdobGlnaHQtY29sb3I6IHRyYW5zcGFyZW50O1xufVxuLmxpbC1ndWkgaW5wdXQge1xuICBib3JkZXI6IDA7XG4gIG91dGxpbmU6IG5vbmU7XG4gIGZvbnQtZmFtaWx5OiB2YXIoLS1mb250LWZhbWlseSk7XG4gIGZvbnQtc2l6ZTogdmFyKC0taW5wdXQtZm9udC1zaXplKTtcbiAgYm9yZGVyLXJhZGl1czogdmFyKC0td2lkZ2V0LWJvcmRlci1yYWRpdXMpO1xuICBoZWlnaHQ6IHZhcigtLXdpZGdldC1oZWlnaHQpO1xuICBiYWNrZ3JvdW5kOiB2YXIoLS13aWRnZXQtY29sb3IpO1xuICBjb2xvcjogdmFyKC0tdGV4dC1jb2xvcik7XG4gIHdpZHRoOiAxMDAlO1xufVxuQG1lZGlhIChob3ZlcjogaG92ZXIpIHtcbiAgLmxpbC1ndWkgaW5wdXQ6aG92ZXIge1xuICAgIGJhY2tncm91bmQ6IHZhcigtLWhvdmVyLWNvbG9yKTtcbiAgfVxuICAubGlsLWd1aSBpbnB1dDphY3RpdmUge1xuICAgIGJhY2tncm91bmQ6IHZhcigtLWZvY3VzLWNvbG9yKTtcbiAgfVxufVxuLmxpbC1ndWkgaW5wdXQ6ZGlzYWJsZWQge1xuICBvcGFjaXR5OiAxO1xufVxuLmxpbC1ndWkgaW5wdXRbdHlwZT10ZXh0XSxcbi5saWwtZ3VpIGlucHV0W3R5cGU9bnVtYmVyXSB7XG4gIHBhZGRpbmc6IHZhcigtLXdpZGdldC1wYWRkaW5nKTtcbiAgLW1vei1hcHBlYXJhbmNlOiB0ZXh0ZmllbGQ7XG59XG4ubGlsLWd1aSBpbnB1dFt0eXBlPXRleHRdOmZvY3VzLFxuLmxpbC1ndWkgaW5wdXRbdHlwZT1udW1iZXJdOmZvY3VzIHtcbiAgYmFja2dyb3VuZDogdmFyKC0tZm9jdXMtY29sb3IpO1xufVxuLmxpbC1ndWkgaW5wdXRbdHlwZT1jaGVja2JveF0ge1xuICBhcHBlYXJhbmNlOiBub25lO1xuICB3aWR0aDogdmFyKC0tY2hlY2tib3gtc2l6ZSk7XG4gIGhlaWdodDogdmFyKC0tY2hlY2tib3gtc2l6ZSk7XG4gIGJvcmRlci1yYWRpdXM6IHZhcigtLXdpZGdldC1ib3JkZXItcmFkaXVzKTtcbiAgdGV4dC1hbGlnbjogY2VudGVyO1xuICBjdXJzb3I6IHBvaW50ZXI7XG59XG4ubGlsLWd1aSBpbnB1dFt0eXBlPWNoZWNrYm94XTpjaGVja2VkOmJlZm9yZSB7XG4gIGZvbnQtZmFtaWx5OiBcImxpbC1ndWlcIjtcbiAgY29udGVudDogXCLinJNcIjtcbiAgZm9udC1zaXplOiB2YXIoLS1jaGVja2JveC1zaXplKTtcbiAgbGluZS1oZWlnaHQ6IHZhcigtLWNoZWNrYm94LXNpemUpO1xufVxuQG1lZGlhIChob3ZlcjogaG92ZXIpIHtcbiAgLmxpbC1ndWkgaW5wdXRbdHlwZT1jaGVja2JveF06Zm9jdXMge1xuICAgIGJveC1zaGFkb3c6IGluc2V0IDAgMCAwIDFweCB2YXIoLS1mb2N1cy1jb2xvcik7XG4gIH1cbn1cbi5saWwtZ3VpIGJ1dHRvbiB7XG4gIG91dGxpbmU6IG5vbmU7XG4gIGN1cnNvcjogcG9pbnRlcjtcbiAgZm9udC1mYW1pbHk6IHZhcigtLWZvbnQtZmFtaWx5KTtcbiAgZm9udC1zaXplOiB2YXIoLS1mb250LXNpemUpO1xuICBjb2xvcjogdmFyKC0tdGV4dC1jb2xvcik7XG4gIHdpZHRoOiAxMDAlO1xuICBib3JkZXI6IG5vbmU7XG59XG4ubGlsLWd1aSAuY29udHJvbGxlciBidXR0b24ge1xuICBoZWlnaHQ6IHZhcigtLXdpZGdldC1oZWlnaHQpO1xuICB0ZXh0LXRyYW5zZm9ybTogbm9uZTtcbiAgYmFja2dyb3VuZDogdmFyKC0td2lkZ2V0LWNvbG9yKTtcbiAgYm9yZGVyLXJhZGl1czogdmFyKC0td2lkZ2V0LWJvcmRlci1yYWRpdXMpO1xufVxuQG1lZGlhIChob3ZlcjogaG92ZXIpIHtcbiAgLmxpbC1ndWkgLmNvbnRyb2xsZXIgYnV0dG9uOmhvdmVyIHtcbiAgICBiYWNrZ3JvdW5kOiB2YXIoLS1ob3Zlci1jb2xvcik7XG4gIH1cbiAgLmxpbC1ndWkgLmNvbnRyb2xsZXIgYnV0dG9uOmZvY3VzIHtcbiAgICBib3gtc2hhZG93OiBpbnNldCAwIDAgMCAxcHggdmFyKC0tZm9jdXMtY29sb3IpO1xuICB9XG59XG4ubGlsLWd1aSAuY29udHJvbGxlciBidXR0b246YWN0aXZlIHtcbiAgYmFja2dyb3VuZDogdmFyKC0tZm9jdXMtY29sb3IpO1xufVxuXG5AZm9udC1mYWNlIHtcbiAgZm9udC1mYW1pbHk6IFwibGlsLWd1aVwiO1xuICBzcmM6IHVybChcImRhdGE6YXBwbGljYXRpb24vZm9udC13b2ZmO2NoYXJzZXQ9dXRmLTg7YmFzZTY0LGQwOUdSZ0FCQUFBQUFBVXNBQXNBQUFBQUNKd0FBUUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFCSFUxVkNBQUFCQ0FBQUFINEFBQURBSW13bVlFOVRMeklBQUFHSUFBQUFQd0FBQUdCS3FINVNZMjFoY0FBQUFjZ0FBQUQwQUFBQ3J1a3l5SkJuYkhsbUFBQUN2QUFBQUY4QUFBQ0VJWnBXSDJobFlXUUFBQU1jQUFBQUp3QUFBRFpmY2oyemFHaGxZUUFBQTBRQUFBQVlBQUFBSkFDNUFIaG9iWFI0QUFBRFhBQUFBQkFBQUFCTUFaQUFBR3h2WTJFQUFBTnNBQUFBRkFBQUFDZ0NFZ0l5YldGNGNBQUFBNEFBQUFBZUFBQUFJQUVmQUJKdVlXMWxBQUFEb0FBQUFTSUFBQUlLOVNVVS9YQnZjM1FBQUFURUFBQUFaZ0FBQUpDVGNNYzJlSnhWamJFT2dqQVVSVStoRlJCSzFkR1JMK0FMbkFpVG95TUxFekZwblB6L2VBc2h3U2E5NzUxN2MvTXd3Sm1lQjlrd1BsKzBjZjUrdUdQWlhzcVB1NG52WmFiY1NabGRaNmtmeVdub21GWS9lU2NLcVpOV3VwS0pPNmtYTjNLOXVDVm9MN2lJblByMVg1YmFYczN0anVNcUN0ekV1YWdtL0FBbHpRZ1BBQUI0bkdOZ1lSQmxuTURBeXNEQVlNL2dCaVQ1b0xRQkF3dURKQU1ERXdNck13TldFSkRtbXNKd2dDRmVYWmdoQmNqbFpNZ0ZDek9pS09JRkFCNzFCYjhBZUp5MWtqRnV3a0FRUlorRHdSQXdCdE5RUlVHS1E4T2RLQ0FXVWhBZ0tMaEl1QXNWU3BXejVCYmtqM2RFZ1lpVUlzenFXZHBaZStaNy93QjFvQ1ltSW9ib2l3aUxUMldqS2wvanNjckhmR2cvcEtkTWt5a2xDNVpzMkxFZkhZcGpjUm9Qem1lOU1XV21rM2RXYks5T2JrV2tpa09ldEo1NTRmV3lvRXNtZFNsdCt1UjBwQ0pSMzRiNnQvVFZnMVNZM3NZdmRmOHZ1aUtycHlhRFhESVNpZWdwMTdwNzU3OUdwM3ArK3k3SFBBaVk5cG1UaWJsanJyODVxU2lkdGxnNCtsMjVHTENhUzhlNnJSeE5CbXNuRVJ1bktiYU9PYlJ6N043Mmp1NXZkQWpZcEJYSGdKeWxPQVZzTXNlREFQRVA4TFlvVUhpY1kyQmlBQUVmaGlBR0pnWldCZ1o3Um5GUmRuVkpFTENRbEJTUmxBVEpNb0xWMkRLNGdsU1lzNnVicTV2YktySkxTYkdyZ0Vtb3ZEdURKVmhlM1Z6Y1hGd05MQ09JTEIvQzRJdVExeFRuNUZQaWxCVGo1RlBtQkFCNFd3b3FBSGljWTJCa1lHQUE0c2sxc1IvaitXMitNbkF6cERCZ0F5RU1RVUNTZzRFSnhBRUF3VWdGSGdCNG5HTmdaR0JnU0dGZ2dKTWhESXdNcUVBWUFCeUhBVEo0bkdOZ0FJSVVORXdtQUFCbDNBR1JlSnhqWUFBQ0lRWWxCaU1HSjN3UUFFY1FCRVY0bkdOZ1pHQmdFR1pnWTJCaUFBRVF5UVdFREF6L3dYd0dBQXNQQVRJQUFIaWNYZEJOU3NOQUhBWHdsMzVpQTBVUVhZbk1TaGZTOUdQWkE3VDdMZ0l1MDNTU3Brd3pZVEl0MUJONEFrL2dLVHlBZUN4ZnczOWpaa2p5bXpjdkF3bUFXL3dnd0hVRUdEYjM2K2pRUTNHWEdvdDc5TDI0anhDUDRnSHpGL0VJcjRqRUllN3d4aE9DM2cyVE1ZeTRRNytMdS9TSHVFZC9pdnQ0d0pkNHdQeGJQRUtNWDNHSTUrREpGR2FTbjRxTnprOG1jYktTUjZ4ZFhkaFN6YU9aSkd0ZGFwZDR2VlBiaTZyUCtjTDdUR1hPSHRYS2xsNGJZMVhsN0VHblB0cDdYeTJuMDB6eUtMVkhma0hCYTRJY0oyb0QzY2dnZ1d2dC9WL0ZiRHJVbEVVSmhUbi8wYXpWV2JOVE5yMEVuczhkZTF0Y2VLOXhabWZCMUNQak9tUEg0a2l0bXZPdWJjTnBtVlROM29GSnlqekN2bm1yd2hKVHpxelZqOWppU1g5MTFGamVBQUI0bkczSE1SS0NNQkJBMGYwZ2lpS2k0RFU4azBWMkdXYklaRE9oNFBvV1d2cTZKNVY4SWY5TlZOUWNhRGh5b3VYTWhZNHJQVGNHN2p3WW1YaEtxOFd6K3A3NjJhTmFlWVhvbTJuM20yZExUVmdzckNnRko3T1RtSWtZYndJYkM2dklCN1dtRmZBQUFBPT1cIikgZm9ybWF0KFwid29mZlwiKTtcbn1gO1xuXG5mdW5jdGlvbiBfaW5qZWN0U3R5bGVzKCBjc3NDb250ZW50ICkge1xuXHRjb25zdCBpbmplY3RlZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoICdzdHlsZScgKTtcblx0aW5qZWN0ZWQuaW5uZXJIVE1MID0gY3NzQ29udGVudDtcblx0Y29uc3QgYmVmb3JlID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvciggJ2hlYWQgbGlua1tyZWw9c3R5bGVzaGVldF0sIGhlYWQgc3R5bGUnICk7XG5cdGlmICggYmVmb3JlICkge1xuXHRcdGRvY3VtZW50LmhlYWQuaW5zZXJ0QmVmb3JlKCBpbmplY3RlZCwgYmVmb3JlICk7XG5cdH0gZWxzZSB7XG5cdFx0ZG9jdW1lbnQuaGVhZC5hcHBlbmRDaGlsZCggaW5qZWN0ZWQgKTtcblx0fVxufVxuXG5cbmxldCBzdHlsZXNJbmplY3RlZCA9IGZhbHNlO1xuXG5jbGFzcyBHVUkge1xuXG5cdC8qKlxuXHQgKiBDcmVhdGVzIGEgcGFuZWwgdGhhdCBob2xkcyBjb250cm9sbGVycy5cblx0ICogQGV4YW1wbGVcblx0ICogbmV3IEdVSSgpO1xuXHQgKiBuZXcgR1VJKCB7IGNvbnRhaW5lcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoICdjdXN0b20nICkgfSApO1xuXHQgKlxuXHQgKiBAcGFyYW0ge29iamVjdH0gW29wdGlvbnNdXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gW29wdGlvbnMuYXV0b1BsYWNlPXRydWVdXG5cdCAqIEFkZHMgdGhlIEdVSSB0byBgZG9jdW1lbnQuYm9keWAgYW5kIGZpeGVzIGl0IHRvIHRoZSB0b3AgcmlnaHQgb2YgdGhlIHBhZ2UuXG5cdCAqXG5cdCAqIEBwYXJhbSB7SFRNTEVsZW1lbnR9IFtvcHRpb25zLmNvbnRhaW5lcl1cblx0ICogQWRkcyB0aGUgR1VJIHRvIHRoaXMgRE9NIGVsZW1lbnQuIE92ZXJyaWRlcyBgYXV0b1BsYWNlYC5cblx0ICpcblx0ICogQHBhcmFtIHtudW1iZXJ9IFtvcHRpb25zLndpZHRoPTI0NV1cblx0ICogV2lkdGggb2YgdGhlIEdVSSBpbiBwaXhlbHMsIHVzdWFsbHkgc2V0IHdoZW4gbmFtZSBsYWJlbHMgYmVjb21lIHRvbyBsb25nLiBOb3RlIHRoYXQgeW91IGNhbiBtYWtlXG5cdCAqIG5hbWUgbGFiZWxzIHdpZGVyIGluIENTUyB3aXRoIGAubGls4oCRZ3VpIHsg4oCR4oCRbmFtZeKAkXdpZHRoOiA1NSUgfWAuXG5cdCAqXG5cdCAqIEBwYXJhbSB7c3RyaW5nfSBbb3B0aW9ucy50aXRsZT1Db250cm9sc11cblx0ICogTmFtZSB0byBkaXNwbGF5IGluIHRoZSB0aXRsZSBiYXIuXG5cdCAqXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gW29wdGlvbnMuY2xvc2VGb2xkZXJzPWZhbHNlXVxuXHQgKiBQYXNzIGB0cnVlYCB0byBjbG9zZSBhbGwgZm9sZGVycyBpbiB0aGlzIEdVSSBieSBkZWZhdWx0LlxuXHQgKlxuXHQgKiBAcGFyYW0ge2Jvb2xlYW59IFtvcHRpb25zLmluamVjdFN0eWxlcz10cnVlXVxuXHQgKiBJbmplY3RzIHRoZSBkZWZhdWx0IHN0eWxlc2hlZXQgaW50byB0aGUgcGFnZSBpZiB0aGlzIGlzIHRoZSBmaXJzdCBHVUkuXG5cdCAqIFBhc3MgYGZhbHNlYCB0byB1c2UgeW91ciBvd24gc3R5bGVzaGVldC5cblx0ICpcblx0ICogQHBhcmFtIHtudW1iZXJ9IFtvcHRpb25zLnRvdWNoU3R5bGVzPXRydWVdXG5cdCAqIE1ha2VzIGNvbnRyb2xsZXJzIGxhcmdlciBvbiB0b3VjaCBkZXZpY2VzLiBQYXNzIGBmYWxzZWAgdG8gZGlzYWJsZSB0b3VjaCBzdHlsZXMuXG5cdCAqXG5cdCAqIEBwYXJhbSB7R1VJfSBbb3B0aW9ucy5wYXJlbnRdXG5cdCAqIEFkZHMgdGhpcyBHVUkgYXMgYSBjaGlsZCBpbiBhbm90aGVyIEdVSS4gVXN1YWxseSB0aGlzIGlzIGRvbmUgZm9yIHlvdSBieSBgYWRkRm9sZGVyKClgLlxuXHQgKi9cblx0Y29uc3RydWN0b3IoIHtcblx0XHRwYXJlbnQsXG5cdFx0YXV0b1BsYWNlID0gcGFyZW50ID09PSB1bmRlZmluZWQsXG5cdFx0Y29udGFpbmVyLFxuXHRcdHdpZHRoLFxuXHRcdHRpdGxlID0gJ0NvbnRyb2xzJyxcblx0XHRjbG9zZUZvbGRlcnMgPSBmYWxzZSxcblx0XHRpbmplY3RTdHlsZXMgPSB0cnVlLFxuXHRcdHRvdWNoU3R5bGVzID0gdHJ1ZVxuXHR9ID0ge30gKSB7XG5cblx0XHQvKipcblx0XHQgKiBUaGUgR1VJIGNvbnRhaW5pbmcgdGhpcyBmb2xkZXIsIG9yIGB1bmRlZmluZWRgIGlmIHRoaXMgaXMgdGhlIHJvb3QgR1VJLlxuXHRcdCAqIEB0eXBlIHtHVUl9XG5cdFx0ICovXG5cdFx0dGhpcy5wYXJlbnQgPSBwYXJlbnQ7XG5cblx0XHQvKipcblx0XHQgKiBUaGUgdG9wIGxldmVsIEdVSSBjb250YWluaW5nIHRoaXMgZm9sZGVyLCBvciBgdGhpc2AgaWYgdGhpcyBpcyB0aGUgcm9vdCBHVUkuXG5cdFx0ICogQHR5cGUge0dVSX1cblx0XHQgKi9cblx0XHR0aGlzLnJvb3QgPSBwYXJlbnQgPyBwYXJlbnQucm9vdCA6IHRoaXM7XG5cblx0XHQvKipcblx0XHQgKiBUaGUgbGlzdCBvZiBjb250cm9sbGVycyBhbmQgZm9sZGVycyBjb250YWluZWQgYnkgdGhpcyBHVUkuXG5cdFx0ICogQHR5cGUge0FycmF5PEdVSXxDb250cm9sbGVyPn1cblx0XHQgKi9cblx0XHR0aGlzLmNoaWxkcmVuID0gW107XG5cblx0XHQvKipcblx0XHQgKiBUaGUgbGlzdCBvZiBjb250cm9sbGVycyBjb250YWluZWQgYnkgdGhpcyBHVUkuXG5cdFx0ICogQHR5cGUge0FycmF5PENvbnRyb2xsZXI+fVxuXHRcdCAqL1xuXHRcdHRoaXMuY29udHJvbGxlcnMgPSBbXTtcblxuXHRcdC8qKlxuXHRcdCAqIFRoZSBsaXN0IG9mIGZvbGRlcnMgY29udGFpbmVkIGJ5IHRoaXMgR1VJLlxuXHRcdCAqIEB0eXBlIHtBcnJheTxHVUk+fVxuXHRcdCAqL1xuXHRcdHRoaXMuZm9sZGVycyA9IFtdO1xuXG5cdFx0LyoqXG5cdFx0ICogVXNlZCB0byBkZXRlcm1pbmUgaWYgdGhlIEdVSSBpcyBjbG9zZWQuIFVzZSBgZ3VpLm9wZW4oKWAgb3IgYGd1aS5jbG9zZSgpYCB0byBjaGFuZ2UgdGhpcy5cblx0XHQgKiBAdHlwZSB7Ym9vbGVhbn1cblx0XHQgKi9cblx0XHR0aGlzLl9jbG9zZWQgPSBmYWxzZTtcblxuXHRcdC8qKlxuXHRcdCAqIFVzZWQgdG8gZGV0ZXJtaW5lIGlmIHRoZSBHVUkgaXMgaGlkZGVuLiBVc2UgYGd1aS5zaG93KClgIG9yIGBndWkuaGlkZSgpYCB0byBjaGFuZ2UgdGhpcy5cblx0XHQgKiBAdHlwZSB7Ym9vbGVhbn1cblx0XHQgKi9cblx0XHR0aGlzLl9oaWRkZW4gPSBmYWxzZTtcblxuXHRcdC8qKlxuXHRcdCAqIFRoZSBvdXRlcm1vc3QgY29udGFpbmVyIGVsZW1lbnQuXG5cdFx0ICogQHR5cGUge0hUTUxFbGVtZW50fVxuXHRcdCAqL1xuXHRcdHRoaXMuZG9tRWxlbWVudCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoICdkaXYnICk7XG5cdFx0dGhpcy5kb21FbGVtZW50LmNsYXNzTGlzdC5hZGQoICdsaWwtZ3VpJyApO1xuXG5cdFx0LyoqXG5cdFx0ICogVGhlIERPTSBlbGVtZW50IHRoYXQgY29udGFpbnMgdGhlIHRpdGxlLlxuXHRcdCAqIEB0eXBlIHtIVE1MRWxlbWVudH1cblx0XHQgKi9cblx0XHR0aGlzLiR0aXRsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoICdidXR0b24nICk7XG5cdFx0dGhpcy4kdGl0bGUuY2xhc3NMaXN0LmFkZCggJ3RpdGxlJyApO1xuXHRcdHRoaXMuJHRpdGxlLnNldEF0dHJpYnV0ZSggJ2FyaWEtZXhwYW5kZWQnLCB0cnVlICk7XG5cblx0XHR0aGlzLiR0aXRsZS5hZGRFdmVudExpc3RlbmVyKCAnY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5BbmltYXRlZCggdGhpcy5fY2xvc2VkICkgKTtcblxuXHRcdC8vIGVuYWJsZXMgOmFjdGl2ZSBwc2V1ZG8gY2xhc3Mgb24gbW9iaWxlXG5cdFx0dGhpcy4kdGl0bGUuYWRkRXZlbnRMaXN0ZW5lciggJ3RvdWNoc3RhcnQnLCAoKSA9PiB7fSwgeyBwYXNzaXZlOiB0cnVlIH0gKTtcblxuXHRcdC8qKlxuXHRcdCAqIFRoZSBET00gZWxlbWVudCB0aGF0IGNvbnRhaW5zIGNoaWxkcmVuLlxuXHRcdCAqIEB0eXBlIHtIVE1MRWxlbWVudH1cblx0XHQgKi9cblx0XHR0aGlzLiRjaGlsZHJlbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoICdkaXYnICk7XG5cdFx0dGhpcy4kY2hpbGRyZW4uY2xhc3NMaXN0LmFkZCggJ2NoaWxkcmVuJyApO1xuXG5cdFx0dGhpcy5kb21FbGVtZW50LmFwcGVuZENoaWxkKCB0aGlzLiR0aXRsZSApO1xuXHRcdHRoaXMuZG9tRWxlbWVudC5hcHBlbmRDaGlsZCggdGhpcy4kY2hpbGRyZW4gKTtcblxuXHRcdHRoaXMudGl0bGUoIHRpdGxlICk7XG5cblx0XHRpZiAoIHRoaXMucGFyZW50ICkge1xuXG5cdFx0XHR0aGlzLnBhcmVudC5jaGlsZHJlbi5wdXNoKCB0aGlzICk7XG5cdFx0XHR0aGlzLnBhcmVudC5mb2xkZXJzLnB1c2goIHRoaXMgKTtcblxuXHRcdFx0dGhpcy5wYXJlbnQuJGNoaWxkcmVuLmFwcGVuZENoaWxkKCB0aGlzLmRvbUVsZW1lbnQgKTtcblxuXHRcdFx0Ly8gU3RvcCB0aGUgY29uc3RydWN0b3IgZWFybHksIGV2ZXJ5dGhpbmcgb253YXJkIG9ubHkgYXBwbGllcyB0byByb290IEdVSSdzXG5cdFx0XHRyZXR1cm47XG5cblx0XHR9XG5cblx0XHR0aGlzLmRvbUVsZW1lbnQuY2xhc3NMaXN0LmFkZCggJ3Jvb3QnICk7XG5cblx0XHRpZiAoIHRvdWNoU3R5bGVzICkge1xuXHRcdFx0dGhpcy5kb21FbGVtZW50LmNsYXNzTGlzdC5hZGQoICdhbGxvdy10b3VjaC1zdHlsZXMnICk7XG5cdFx0fVxuXG5cdFx0Ly8gSW5qZWN0IHN0eWxlc2hlZXQgaWYgd2UgaGF2ZW4ndCBkb25lIHRoYXQgeWV0XG5cdFx0aWYgKCAhc3R5bGVzSW5qZWN0ZWQgJiYgaW5qZWN0U3R5bGVzICkge1xuXHRcdFx0X2luamVjdFN0eWxlcyggc3R5bGVzaGVldCApO1xuXHRcdFx0c3R5bGVzSW5qZWN0ZWQgPSB0cnVlO1xuXHRcdH1cblxuXHRcdGlmICggY29udGFpbmVyICkge1xuXG5cdFx0XHRjb250YWluZXIuYXBwZW5kQ2hpbGQoIHRoaXMuZG9tRWxlbWVudCApO1xuXG5cdFx0fSBlbHNlIGlmICggYXV0b1BsYWNlICkge1xuXG5cdFx0XHR0aGlzLmRvbUVsZW1lbnQuY2xhc3NMaXN0LmFkZCggJ2F1dG9QbGFjZScgKTtcblx0XHRcdGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoIHRoaXMuZG9tRWxlbWVudCApO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCB3aWR0aCApIHtcblx0XHRcdHRoaXMuZG9tRWxlbWVudC5zdHlsZS5zZXRQcm9wZXJ0eSggJy0td2lkdGgnLCB3aWR0aCArICdweCcgKTtcblx0XHR9XG5cblx0XHR0aGlzLl9jbG9zZUZvbGRlcnMgPSBjbG9zZUZvbGRlcnM7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBBZGRzIGEgY29udHJvbGxlciB0byB0aGUgR1VJLCBpbmZlcnJpbmcgY29udHJvbGxlciB0eXBlIHVzaW5nIHRoZSBgdHlwZW9mYCBvcGVyYXRvci5cblx0ICogQGV4YW1wbGVcblx0ICogZ3VpLmFkZCggb2JqZWN0LCAncHJvcGVydHknICk7XG5cdCAqIGd1aS5hZGQoIG9iamVjdCwgJ251bWJlcicsIDAsIDEwMCwgMSApO1xuXHQgKiBndWkuYWRkKCBvYmplY3QsICdvcHRpb25zJywgWyAxLCAyLCAzIF0gKTtcblx0ICpcblx0ICogQHBhcmFtIHtvYmplY3R9IG9iamVjdCBUaGUgb2JqZWN0IHRoZSBjb250cm9sbGVyIHdpbGwgbW9kaWZ5LlxuXHQgKiBAcGFyYW0ge3N0cmluZ30gcHJvcGVydHkgTmFtZSBvZiB0aGUgcHJvcGVydHkgdG8gY29udHJvbC5cblx0ICogQHBhcmFtIHtudW1iZXJ8b2JqZWN0fEFycmF5fSBbJDFdIE1pbmltdW0gdmFsdWUgZm9yIG51bWJlciBjb250cm9sbGVycywgb3IgdGhlIHNldCBvZlxuXHQgKiBzZWxlY3RhYmxlIHZhbHVlcyBmb3IgYSBkcm9wZG93bi5cblx0ICogQHBhcmFtIHtudW1iZXJ9IFttYXhdIE1heGltdW0gdmFsdWUgZm9yIG51bWJlciBjb250cm9sbGVycy5cblx0ICogQHBhcmFtIHtudW1iZXJ9IFtzdGVwXSBTdGVwIHZhbHVlIGZvciBudW1iZXIgY29udHJvbGxlcnMuXG5cdCAqIEByZXR1cm5zIHtDb250cm9sbGVyfVxuXHQgKi9cblx0YWRkKCBvYmplY3QsIHByb3BlcnR5LCAkMSwgbWF4LCBzdGVwICkge1xuXG5cdFx0aWYgKCBPYmplY3QoICQxICkgPT09ICQxICkge1xuXG5cdFx0XHRyZXR1cm4gbmV3IE9wdGlvbkNvbnRyb2xsZXIoIHRoaXMsIG9iamVjdCwgcHJvcGVydHksICQxICk7XG5cblx0XHR9XG5cblx0XHRjb25zdCBpbml0aWFsVmFsdWUgPSBvYmplY3RbIHByb3BlcnR5IF07XG5cblx0XHRzd2l0Y2ggKCB0eXBlb2YgaW5pdGlhbFZhbHVlICkge1xuXG5cdFx0XHRjYXNlICdudW1iZXInOlxuXG5cdFx0XHRcdHJldHVybiBuZXcgTnVtYmVyQ29udHJvbGxlciggdGhpcywgb2JqZWN0LCBwcm9wZXJ0eSwgJDEsIG1heCwgc3RlcCApO1xuXG5cdFx0XHRjYXNlICdib29sZWFuJzpcblxuXHRcdFx0XHRyZXR1cm4gbmV3IEJvb2xlYW5Db250cm9sbGVyKCB0aGlzLCBvYmplY3QsIHByb3BlcnR5ICk7XG5cblx0XHRcdGNhc2UgJ3N0cmluZyc6XG5cblx0XHRcdFx0cmV0dXJuIG5ldyBTdHJpbmdDb250cm9sbGVyKCB0aGlzLCBvYmplY3QsIHByb3BlcnR5ICk7XG5cblx0XHRcdGNhc2UgJ2Z1bmN0aW9uJzpcblxuXHRcdFx0XHRyZXR1cm4gbmV3IEZ1bmN0aW9uQ29udHJvbGxlciggdGhpcywgb2JqZWN0LCBwcm9wZXJ0eSApO1xuXG5cdFx0fVxuXG5cdFx0Y29uc29sZS5lcnJvciggYGd1aS5hZGQgZmFpbGVkXG5cdHByb3BlcnR5OmAsIHByb3BlcnR5LCBgXG5cdG9iamVjdDpgLCBvYmplY3QsIGBcblx0dmFsdWU6YCwgaW5pdGlhbFZhbHVlICk7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBBZGRzIGEgY29sb3IgY29udHJvbGxlciB0byB0aGUgR1VJLlxuXHQgKiBAZXhhbXBsZVxuXHQgKiBwYXJhbXMgPSB7XG5cdCAqIFx0Y3NzQ29sb3I6ICcjZmYwMGZmJyxcblx0ICogXHRyZ2JDb2xvcjogeyByOiAwLCBnOiAwLjIsIGI6IDAuNCB9LFxuXHQgKiBcdGN1c3RvbVJhbmdlOiBbIDAsIDEyNywgMjU1IF0sXG5cdCAqIH07XG5cdCAqXG5cdCAqIGd1aS5hZGRDb2xvciggcGFyYW1zLCAnY3NzQ29sb3InICk7XG5cdCAqIGd1aS5hZGRDb2xvciggcGFyYW1zLCAncmdiQ29sb3InICk7XG5cdCAqIGd1aS5hZGRDb2xvciggcGFyYW1zLCAnY3VzdG9tUmFuZ2UnLCAyNTUgKTtcblx0ICpcblx0ICogQHBhcmFtIHtvYmplY3R9IG9iamVjdCBUaGUgb2JqZWN0IHRoZSBjb250cm9sbGVyIHdpbGwgbW9kaWZ5LlxuXHQgKiBAcGFyYW0ge3N0cmluZ30gcHJvcGVydHkgTmFtZSBvZiB0aGUgcHJvcGVydHkgdG8gY29udHJvbC5cblx0ICogQHBhcmFtIHtudW1iZXJ9IHJnYlNjYWxlIE1heGltdW0gdmFsdWUgZm9yIGEgY29sb3IgY2hhbm5lbCB3aGVuIHVzaW5nIGFuIFJHQiBjb2xvci4gWW91IG1heVxuXHQgKiBuZWVkIHRvIHNldCB0aGlzIHRvIDI1NSBpZiB5b3VyIGNvbG9ycyBhcmUgdG9vIGJyaWdodC5cblx0ICogQHJldHVybnMge0NvbnRyb2xsZXJ9XG5cdCAqL1xuXHRhZGRDb2xvciggb2JqZWN0LCBwcm9wZXJ0eSwgcmdiU2NhbGUgPSAxICkge1xuXHRcdHJldHVybiBuZXcgQ29sb3JDb250cm9sbGVyKCB0aGlzLCBvYmplY3QsIHByb3BlcnR5LCByZ2JTY2FsZSApO1xuXHR9XG5cblx0LyoqXG5cdCAqIEFkZHMgYSBmb2xkZXIgdG8gdGhlIEdVSSwgd2hpY2ggaXMganVzdCBhbm90aGVyIEdVSS4gVGhpcyBtZXRob2QgcmV0dXJuc1xuXHQgKiB0aGUgbmVzdGVkIEdVSSBzbyB5b3UgY2FuIGFkZCBjb250cm9sbGVycyB0byBpdC5cblx0ICogQGV4YW1wbGVcblx0ICogY29uc3QgZm9sZGVyID0gZ3VpLmFkZEZvbGRlciggJ1Bvc2l0aW9uJyApO1xuXHQgKiBmb2xkZXIuYWRkKCBwb3NpdGlvbiwgJ3gnICk7XG5cdCAqIGZvbGRlci5hZGQoIHBvc2l0aW9uLCAneScgKTtcblx0ICogZm9sZGVyLmFkZCggcG9zaXRpb24sICd6JyApO1xuXHQgKlxuXHQgKiBAcGFyYW0ge3N0cmluZ30gdGl0bGUgTmFtZSB0byBkaXNwbGF5IGluIHRoZSBmb2xkZXIncyB0aXRsZSBiYXIuXG5cdCAqIEByZXR1cm5zIHtHVUl9XG5cdCAqL1xuXHRhZGRGb2xkZXIoIHRpdGxlICkge1xuXHRcdGNvbnN0IGZvbGRlciA9IG5ldyBHVUkoIHsgcGFyZW50OiB0aGlzLCB0aXRsZSB9ICk7XG5cdFx0aWYgKCB0aGlzLnJvb3QuX2Nsb3NlRm9sZGVycyApIGZvbGRlci5jbG9zZSgpO1xuXHRcdHJldHVybiBmb2xkZXI7XG5cdH1cblxuXHQvKipcblx0ICogUmVjYWxscyB2YWx1ZXMgdGhhdCB3ZXJlIHNhdmVkIHdpdGggYGd1aS5zYXZlKClgLlxuXHQgKiBAcGFyYW0ge29iamVjdH0gb2JqXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gcmVjdXJzaXZlIFBhc3MgZmFsc2UgdG8gZXhjbHVkZSBmb2xkZXJzIGRlc2NlbmRpbmcgZnJvbSB0aGlzIEdVSS5cblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqL1xuXHRsb2FkKCBvYmosIHJlY3Vyc2l2ZSA9IHRydWUgKSB7XG5cblx0XHRpZiAoIG9iai5jb250cm9sbGVycyApIHtcblxuXHRcdFx0dGhpcy5jb250cm9sbGVycy5mb3JFYWNoKCBjID0+IHtcblxuXHRcdFx0XHRpZiAoIGMgaW5zdGFuY2VvZiBGdW5jdGlvbkNvbnRyb2xsZXIgKSByZXR1cm47XG5cblx0XHRcdFx0aWYgKCBjLl9uYW1lIGluIG9iai5jb250cm9sbGVycyApIHtcblx0XHRcdFx0XHRjLmxvYWQoIG9iai5jb250cm9sbGVyc1sgYy5fbmFtZSBdICk7XG5cdFx0XHRcdH1cblxuXHRcdFx0fSApO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCByZWN1cnNpdmUgJiYgb2JqLmZvbGRlcnMgKSB7XG5cblx0XHRcdHRoaXMuZm9sZGVycy5mb3JFYWNoKCBmID0+IHtcblxuXHRcdFx0XHRpZiAoIGYuX3RpdGxlIGluIG9iai5mb2xkZXJzICkge1xuXHRcdFx0XHRcdGYubG9hZCggb2JqLmZvbGRlcnNbIGYuX3RpdGxlIF0gKTtcblx0XHRcdFx0fVxuXG5cdFx0XHR9ICk7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gdGhpcztcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJldHVybnMgYW4gb2JqZWN0IG1hcHBpbmcgY29udHJvbGxlciBuYW1lcyB0byB2YWx1ZXMuIFRoZSBvYmplY3QgY2FuIGJlIHBhc3NlZCB0byBgZ3VpLmxvYWQoKWAgdG9cblx0ICogcmVjYWxsIHRoZXNlIHZhbHVlcy5cblx0ICogQGV4YW1wbGVcblx0ICoge1xuXHQgKiBcdGNvbnRyb2xsZXJzOiB7XG5cdCAqIFx0XHRwcm9wMTogMSxcblx0ICogXHRcdHByb3AyOiAndmFsdWUnLFxuXHQgKiBcdFx0Li4uXG5cdCAqIFx0fSxcblx0ICogXHRmb2xkZXJzOiB7XG5cdCAqIFx0XHRmb2xkZXJOYW1lMTogeyBjb250cm9sbGVycywgZm9sZGVycyB9LFxuXHQgKiBcdFx0Zm9sZGVyTmFtZTI6IHsgY29udHJvbGxlcnMsIGZvbGRlcnMgfVxuXHQgKiBcdFx0Li4uXG5cdCAqIFx0fVxuXHQgKiB9XG5cdCAqXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gcmVjdXJzaXZlIFBhc3MgZmFsc2UgdG8gZXhjbHVkZSBmb2xkZXJzIGRlc2NlbmRpbmcgZnJvbSB0aGlzIEdVSS5cblx0ICogQHJldHVybnMge29iamVjdH1cblx0ICovXG5cdHNhdmUoIHJlY3Vyc2l2ZSA9IHRydWUgKSB7XG5cblx0XHRjb25zdCBvYmogPSB7XG5cdFx0XHRjb250cm9sbGVyczoge30sXG5cdFx0XHRmb2xkZXJzOiB7fVxuXHRcdH07XG5cblx0XHR0aGlzLmNvbnRyb2xsZXJzLmZvckVhY2goIGMgPT4ge1xuXG5cdFx0XHRpZiAoIGMgaW5zdGFuY2VvZiBGdW5jdGlvbkNvbnRyb2xsZXIgKSByZXR1cm47XG5cblx0XHRcdGlmICggYy5fbmFtZSBpbiBvYmouY29udHJvbGxlcnMgKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvciggYENhbm5vdCBzYXZlIEdVSSB3aXRoIGR1cGxpY2F0ZSBwcm9wZXJ0eSBcIiR7Yy5fbmFtZX1cImAgKTtcblx0XHRcdH1cblxuXHRcdFx0b2JqLmNvbnRyb2xsZXJzWyBjLl9uYW1lIF0gPSBjLnNhdmUoKTtcblxuXHRcdH0gKTtcblxuXHRcdGlmICggcmVjdXJzaXZlICkge1xuXG5cdFx0XHR0aGlzLmZvbGRlcnMuZm9yRWFjaCggZiA9PiB7XG5cblx0XHRcdFx0aWYgKCBmLl90aXRsZSBpbiBvYmouZm9sZGVycyApIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoIGBDYW5ub3Qgc2F2ZSBHVUkgd2l0aCBkdXBsaWNhdGUgZm9sZGVyIFwiJHtmLl90aXRsZX1cImAgKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdG9iai5mb2xkZXJzWyBmLl90aXRsZSBdID0gZi5zYXZlKCk7XG5cblx0XHRcdH0gKTtcblxuXHRcdH1cblxuXHRcdHJldHVybiBvYmo7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBPcGVucyBhIEdVSSBvciBmb2xkZXIuIEdVSSBhbmQgZm9sZGVycyBhcmUgb3BlbiBieSBkZWZhdWx0LlxuXHQgKiBAcGFyYW0ge2Jvb2xlYW59IG9wZW4gUGFzcyBmYWxzZSB0byBjbG9zZS5cblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqIEBleGFtcGxlXG5cdCAqIGd1aS5vcGVuKCk7IC8vIG9wZW5cblx0ICogZ3VpLm9wZW4oIGZhbHNlICk7IC8vIGNsb3NlXG5cdCAqIGd1aS5vcGVuKCBndWkuX2Nsb3NlZCApOyAvLyB0b2dnbGVcblx0ICovXG5cdG9wZW4oIG9wZW4gPSB0cnVlICkge1xuXG5cdFx0dGhpcy5fc2V0Q2xvc2VkKCAhb3BlbiApO1xuXG5cdFx0dGhpcy4kdGl0bGUuc2V0QXR0cmlidXRlKCAnYXJpYS1leHBhbmRlZCcsICF0aGlzLl9jbG9zZWQgKTtcblx0XHR0aGlzLmRvbUVsZW1lbnQuY2xhc3NMaXN0LnRvZ2dsZSggJ2Nsb3NlZCcsIHRoaXMuX2Nsb3NlZCApO1xuXG5cdFx0cmV0dXJuIHRoaXM7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBDbG9zZXMgdGhlIEdVSS5cblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqL1xuXHRjbG9zZSgpIHtcblx0XHRyZXR1cm4gdGhpcy5vcGVuKCBmYWxzZSApO1xuXHR9XG5cblx0X3NldENsb3NlZCggY2xvc2VkICkge1xuXHRcdGlmICggdGhpcy5fY2xvc2VkID09PSBjbG9zZWQgKSByZXR1cm47XG5cdFx0dGhpcy5fY2xvc2VkID0gY2xvc2VkO1xuXHRcdHRoaXMuX2NhbGxPbk9wZW5DbG9zZSggdGhpcyApO1xuXHR9XG5cblx0LyoqXG5cdCAqIFNob3dzIHRoZSBHVUkgYWZ0ZXIgaXQncyBiZWVuIGhpZGRlbi5cblx0ICogQHBhcmFtIHtib29sZWFufSBzaG93XG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKiBAZXhhbXBsZVxuXHQgKiBndWkuc2hvdygpO1xuXHQgKiBndWkuc2hvdyggZmFsc2UgKTsgLy8gaGlkZVxuXHQgKiBndWkuc2hvdyggZ3VpLl9oaWRkZW4gKTsgLy8gdG9nZ2xlXG5cdCAqL1xuXHRzaG93KCBzaG93ID0gdHJ1ZSApIHtcblxuXHRcdHRoaXMuX2hpZGRlbiA9ICFzaG93O1xuXG5cdFx0dGhpcy5kb21FbGVtZW50LnN0eWxlLmRpc3BsYXkgPSB0aGlzLl9oaWRkZW4gPyAnbm9uZScgOiAnJztcblxuXHRcdHJldHVybiB0aGlzO1xuXG5cdH1cblxuXHQvKipcblx0ICogSGlkZXMgdGhlIEdVSS5cblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqL1xuXHRoaWRlKCkge1xuXHRcdHJldHVybiB0aGlzLnNob3coIGZhbHNlICk7XG5cdH1cblxuXHRvcGVuQW5pbWF0ZWQoIG9wZW4gPSB0cnVlICkge1xuXG5cdFx0Ly8gc2V0IHN0YXRlIGltbWVkaWF0ZWx5XG5cdFx0dGhpcy5fc2V0Q2xvc2VkKCAhb3BlbiApO1xuXG5cdFx0dGhpcy4kdGl0bGUuc2V0QXR0cmlidXRlKCAnYXJpYS1leHBhbmRlZCcsICF0aGlzLl9jbG9zZWQgKTtcblxuXHRcdC8vIHdhaXQgZm9yIG5leHQgZnJhbWUgdG8gbWVhc3VyZSAkY2hpbGRyZW5cblx0XHRyZXF1ZXN0QW5pbWF0aW9uRnJhbWUoICgpID0+IHtcblxuXHRcdFx0Ly8gZXhwbGljaXRseSBzZXQgaW5pdGlhbCBoZWlnaHQgZm9yIHRyYW5zaXRpb25cblx0XHRcdGNvbnN0IGluaXRpYWxIZWlnaHQgPSB0aGlzLiRjaGlsZHJlbi5jbGllbnRIZWlnaHQ7XG5cdFx0XHR0aGlzLiRjaGlsZHJlbi5zdHlsZS5oZWlnaHQgPSBpbml0aWFsSGVpZ2h0ICsgJ3B4JztcblxuXHRcdFx0dGhpcy5kb21FbGVtZW50LmNsYXNzTGlzdC5hZGQoICd0cmFuc2l0aW9uJyApO1xuXG5cdFx0XHRjb25zdCBvblRyYW5zaXRpb25FbmQgPSBlID0+IHtcblx0XHRcdFx0aWYgKCBlLnRhcmdldCAhPT0gdGhpcy4kY2hpbGRyZW4gKSByZXR1cm47XG5cdFx0XHRcdHRoaXMuJGNoaWxkcmVuLnN0eWxlLmhlaWdodCA9ICcnO1xuXHRcdFx0XHR0aGlzLmRvbUVsZW1lbnQuY2xhc3NMaXN0LnJlbW92ZSggJ3RyYW5zaXRpb24nICk7XG5cdFx0XHRcdHRoaXMuJGNoaWxkcmVuLnJlbW92ZUV2ZW50TGlzdGVuZXIoICd0cmFuc2l0aW9uZW5kJywgb25UcmFuc2l0aW9uRW5kICk7XG5cdFx0XHR9O1xuXG5cdFx0XHR0aGlzLiRjaGlsZHJlbi5hZGRFdmVudExpc3RlbmVyKCAndHJhbnNpdGlvbmVuZCcsIG9uVHJhbnNpdGlvbkVuZCApO1xuXG5cdFx0XHQvLyB0b2RvOiB0aGlzIGlzIHdyb25nIGlmIGNoaWxkcmVuJ3Mgc2Nyb2xsSGVpZ2h0IG1ha2VzIGZvciBhIGd1aSB0YWxsZXIgdGhhbiBtYXhIZWlnaHRcblx0XHRcdGNvbnN0IHRhcmdldEhlaWdodCA9ICFvcGVuID8gMCA6IHRoaXMuJGNoaWxkcmVuLnNjcm9sbEhlaWdodDtcblxuXHRcdFx0dGhpcy5kb21FbGVtZW50LmNsYXNzTGlzdC50b2dnbGUoICdjbG9zZWQnLCAhb3BlbiApO1xuXG5cdFx0XHRyZXF1ZXN0QW5pbWF0aW9uRnJhbWUoICgpID0+IHtcblx0XHRcdFx0dGhpcy4kY2hpbGRyZW4uc3R5bGUuaGVpZ2h0ID0gdGFyZ2V0SGVpZ2h0ICsgJ3B4Jztcblx0XHRcdH0gKTtcblxuXHRcdH0gKTtcblxuXHRcdHJldHVybiB0aGlzO1xuXG5cdH1cblxuXHQvKipcblx0ICogQ2hhbmdlIHRoZSB0aXRsZSBvZiB0aGlzIEdVSS5cblx0ICogQHBhcmFtIHtzdHJpbmd9IHRpdGxlXG5cdCAqIEByZXR1cm5zIHt0aGlzfVxuXHQgKi9cblx0dGl0bGUoIHRpdGxlICkge1xuXHRcdC8qKlxuXHRcdCAqIEN1cnJlbnQgdGl0bGUgb2YgdGhlIEdVSS4gVXNlIGBndWkudGl0bGUoICdUaXRsZScgKWAgdG8gbW9kaWZ5IHRoaXMgdmFsdWUuXG5cdFx0ICogQHR5cGUge3N0cmluZ31cblx0XHQgKi9cblx0XHR0aGlzLl90aXRsZSA9IHRpdGxlO1xuXHRcdHRoaXMuJHRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxuXHQvKipcblx0ICogUmVzZXRzIGFsbCBjb250cm9sbGVycyB0byB0aGVpciBpbml0aWFsIHZhbHVlcy5cblx0ICogQHBhcmFtIHtib29sZWFufSByZWN1cnNpdmUgUGFzcyBmYWxzZSB0byBleGNsdWRlIGZvbGRlcnMgZGVzY2VuZGluZyBmcm9tIHRoaXMgR1VJLlxuXHQgKiBAcmV0dXJucyB7dGhpc31cblx0ICovXG5cdHJlc2V0KCByZWN1cnNpdmUgPSB0cnVlICkge1xuXHRcdGNvbnN0IGNvbnRyb2xsZXJzID0gcmVjdXJzaXZlID8gdGhpcy5jb250cm9sbGVyc1JlY3Vyc2l2ZSgpIDogdGhpcy5jb250cm9sbGVycztcblx0XHRjb250cm9sbGVycy5mb3JFYWNoKCBjID0+IGMucmVzZXQoKSApO1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0LyoqXG5cdCAqIFBhc3MgYSBmdW5jdGlvbiB0byBiZSBjYWxsZWQgd2hlbmV2ZXIgYSBjb250cm9sbGVyIGluIHRoaXMgR1VJIGNoYW5nZXMuXG5cdCAqIEBwYXJhbSB7ZnVuY3Rpb24oe29iamVjdDpvYmplY3QsIHByb3BlcnR5OnN0cmluZywgdmFsdWU6YW55LCBjb250cm9sbGVyOkNvbnRyb2xsZXJ9KX0gY2FsbGJhY2tcblx0ICogQHJldHVybnMge3RoaXN9XG5cdCAqIEBleGFtcGxlXG5cdCAqIGd1aS5vbkNoYW5nZSggZXZlbnQgPT4ge1xuXHQgKiBcdGV2ZW50Lm9iamVjdCAgICAgLy8gb2JqZWN0IHRoYXQgd2FzIG1vZGlmaWVkXG5cdCAqIFx0ZXZlbnQucHJvcGVydHkgICAvLyBzdHJpbmcsIG5hbWUgb2YgcHJvcGVydHlcblx0ICogXHRldmVudC52YWx1ZSAgICAgIC8vIG5ldyB2YWx1ZSBvZiBjb250cm9sbGVyXG5cdCAqIFx0ZXZlbnQuY29udHJvbGxlciAvLyBjb250cm9sbGVyIHRoYXQgd2FzIG1vZGlmaWVkXG5cdCAqIH0gKTtcblx0ICovXG5cdG9uQ2hhbmdlKCBjYWxsYmFjayApIHtcblx0XHQvKipcblx0XHQgKiBVc2VkIHRvIGFjY2VzcyB0aGUgZnVuY3Rpb24gYm91bmQgdG8gYG9uQ2hhbmdlYCBldmVudHMuIERvbid0IG1vZGlmeSB0aGlzIHZhbHVlXG5cdFx0ICogZGlyZWN0bHkuIFVzZSB0aGUgYGd1aS5vbkNoYW5nZSggY2FsbGJhY2sgKWAgbWV0aG9kIGluc3RlYWQuXG5cdFx0ICogQHR5cGUge0Z1bmN0aW9ufVxuXHRcdCAqL1xuXHRcdHRoaXMuX29uQ2hhbmdlID0gY2FsbGJhY2s7XG5cdFx0cmV0dXJuIHRoaXM7XG5cdH1cblxuXHRfY2FsbE9uQ2hhbmdlKCBjb250cm9sbGVyICkge1xuXG5cdFx0aWYgKCB0aGlzLnBhcmVudCApIHtcblx0XHRcdHRoaXMucGFyZW50Ll9jYWxsT25DaGFuZ2UoIGNvbnRyb2xsZXIgKTtcblx0XHR9XG5cblx0XHRpZiAoIHRoaXMuX29uQ2hhbmdlICE9PSB1bmRlZmluZWQgKSB7XG5cdFx0XHR0aGlzLl9vbkNoYW5nZS5jYWxsKCB0aGlzLCB7XG5cdFx0XHRcdG9iamVjdDogY29udHJvbGxlci5vYmplY3QsXG5cdFx0XHRcdHByb3BlcnR5OiBjb250cm9sbGVyLnByb3BlcnR5LFxuXHRcdFx0XHR2YWx1ZTogY29udHJvbGxlci5nZXRWYWx1ZSgpLFxuXHRcdFx0XHRjb250cm9sbGVyXG5cdFx0XHR9ICk7XG5cdFx0fVxuXHR9XG5cblx0LyoqXG5cdCAqIFBhc3MgYSBmdW5jdGlvbiB0byBiZSBjYWxsZWQgd2hlbmV2ZXIgYSBjb250cm9sbGVyIGluIHRoaXMgR1VJIGhhcyBmaW5pc2hlZCBjaGFuZ2luZy5cblx0ICogQHBhcmFtIHtmdW5jdGlvbih7b2JqZWN0Om9iamVjdCwgcHJvcGVydHk6c3RyaW5nLCB2YWx1ZTphbnksIGNvbnRyb2xsZXI6Q29udHJvbGxlcn0pfSBjYWxsYmFja1xuXHQgKiBAcmV0dXJucyB7dGhpc31cblx0ICogQGV4YW1wbGVcblx0ICogZ3VpLm9uRmluaXNoQ2hhbmdlKCBldmVudCA9PiB7XG5cdCAqIFx0ZXZlbnQub2JqZWN0ICAgICAvLyBvYmplY3QgdGhhdCB3YXMgbW9kaWZpZWRcblx0ICogXHRldmVudC5wcm9wZXJ0eSAgIC8vIHN0cmluZywgbmFtZSBvZiBwcm9wZXJ0eVxuXHQgKiBcdGV2ZW50LnZhbHVlICAgICAgLy8gbmV3IHZhbHVlIG9mIGNvbnRyb2xsZXJcblx0ICogXHRldmVudC5jb250cm9sbGVyIC8vIGNvbnRyb2xsZXIgdGhhdCB3YXMgbW9kaWZpZWRcblx0ICogfSApO1xuXHQgKi9cblx0b25GaW5pc2hDaGFuZ2UoIGNhbGxiYWNrICkge1xuXHRcdC8qKlxuXHRcdCAqIFVzZWQgdG8gYWNjZXNzIHRoZSBmdW5jdGlvbiBib3VuZCB0byBgb25GaW5pc2hDaGFuZ2VgIGV2ZW50cy4gRG9uJ3QgbW9kaWZ5IHRoaXMgdmFsdWVcblx0XHQgKiBkaXJlY3RseS4gVXNlIHRoZSBgZ3VpLm9uRmluaXNoQ2hhbmdlKCBjYWxsYmFjayApYCBtZXRob2QgaW5zdGVhZC5cblx0XHQgKiBAdHlwZSB7RnVuY3Rpb259XG5cdFx0ICovXG5cdFx0dGhpcy5fb25GaW5pc2hDaGFuZ2UgPSBjYWxsYmFjaztcblx0XHRyZXR1cm4gdGhpcztcblx0fVxuXG5cdF9jYWxsT25GaW5pc2hDaGFuZ2UoIGNvbnRyb2xsZXIgKSB7XG5cblx0XHRpZiAoIHRoaXMucGFyZW50ICkge1xuXHRcdFx0dGhpcy5wYXJlbnQuX2NhbGxPbkZpbmlzaENoYW5nZSggY29udHJvbGxlciApO1xuXHRcdH1cblxuXHRcdGlmICggdGhpcy5fb25GaW5pc2hDaGFuZ2UgIT09IHVuZGVmaW5lZCApIHtcblx0XHRcdHRoaXMuX29uRmluaXNoQ2hhbmdlLmNhbGwoIHRoaXMsIHtcblx0XHRcdFx0b2JqZWN0OiBjb250cm9sbGVyLm9iamVjdCxcblx0XHRcdFx0cHJvcGVydHk6IGNvbnRyb2xsZXIucHJvcGVydHksXG5cdFx0XHRcdHZhbHVlOiBjb250cm9sbGVyLmdldFZhbHVlKCksXG5cdFx0XHRcdGNvbnRyb2xsZXJcblx0XHRcdH0gKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogUGFzcyBhIGZ1bmN0aW9uIHRvIGJlIGNhbGxlZCB3aGVuIHRoaXMgR1VJIG9yIGl0cyBkZXNjZW5kYW50cyBhcmUgb3BlbmVkIG9yIGNsb3NlZC5cblx0ICogQHBhcmFtIHtmdW5jdGlvbihHVUkpfSBjYWxsYmFja1xuXHQgKiBAcmV0dXJucyB7dGhpc31cblx0ICogQGV4YW1wbGVcblx0ICogZ3VpLm9uT3BlbkNsb3NlKCBjaGFuZ2VkR1VJID0+IHtcblx0ICogXHRjb25zb2xlLmxvZyggY2hhbmdlZEdVSS5fY2xvc2VkICk7XG5cdCAqIH0gKTtcblx0ICovXG5cdG9uT3BlbkNsb3NlKCBjYWxsYmFjayApIHtcblx0XHR0aGlzLl9vbk9wZW5DbG9zZSA9IGNhbGxiYWNrO1xuXHRcdHJldHVybiB0aGlzO1xuXHR9XG5cblx0X2NhbGxPbk9wZW5DbG9zZSggY2hhbmdlZEdVSSApIHtcblx0XHRpZiAoIHRoaXMucGFyZW50ICkge1xuXHRcdFx0dGhpcy5wYXJlbnQuX2NhbGxPbk9wZW5DbG9zZSggY2hhbmdlZEdVSSApO1xuXHRcdH1cblxuXHRcdGlmICggdGhpcy5fb25PcGVuQ2xvc2UgIT09IHVuZGVmaW5lZCApIHtcblx0XHRcdHRoaXMuX29uT3BlbkNsb3NlLmNhbGwoIHRoaXMsIGNoYW5nZWRHVUkgKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogRGVzdHJveXMgYWxsIERPTSBlbGVtZW50cyBhbmQgZXZlbnQgbGlzdGVuZXJzIGFzc29jaWF0ZWQgd2l0aCB0aGlzIEdVSS5cblx0ICovXG5cdGRlc3Ryb3koKSB7XG5cblx0XHRpZiAoIHRoaXMucGFyZW50ICkge1xuXHRcdFx0dGhpcy5wYXJlbnQuY2hpbGRyZW4uc3BsaWNlKCB0aGlzLnBhcmVudC5jaGlsZHJlbi5pbmRleE9mKCB0aGlzICksIDEgKTtcblx0XHRcdHRoaXMucGFyZW50LmZvbGRlcnMuc3BsaWNlKCB0aGlzLnBhcmVudC5mb2xkZXJzLmluZGV4T2YoIHRoaXMgKSwgMSApO1xuXHRcdH1cblxuXHRcdGlmICggdGhpcy5kb21FbGVtZW50LnBhcmVudEVsZW1lbnQgKSB7XG5cdFx0XHR0aGlzLmRvbUVsZW1lbnQucGFyZW50RWxlbWVudC5yZW1vdmVDaGlsZCggdGhpcy5kb21FbGVtZW50ICk7XG5cdFx0fVxuXG5cdFx0QXJyYXkuZnJvbSggdGhpcy5jaGlsZHJlbiApLmZvckVhY2goIGMgPT4gYy5kZXN0cm95KCkgKTtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJldHVybnMgYW4gYXJyYXkgb2YgY29udHJvbGxlcnMgY29udGFpbmVkIGJ5IHRoaXMgR1VJIGFuZCBpdHMgZGVzY2VuZGVudHMuXG5cdCAqIEByZXR1cm5zIHtDb250cm9sbGVyW119XG5cdCAqL1xuXHRjb250cm9sbGVyc1JlY3Vyc2l2ZSgpIHtcblx0XHRsZXQgY29udHJvbGxlcnMgPSBBcnJheS5mcm9tKCB0aGlzLmNvbnRyb2xsZXJzICk7XG5cdFx0dGhpcy5mb2xkZXJzLmZvckVhY2goIGYgPT4ge1xuXHRcdFx0Y29udHJvbGxlcnMgPSBjb250cm9sbGVycy5jb25jYXQoIGYuY29udHJvbGxlcnNSZWN1cnNpdmUoKSApO1xuXHRcdH0gKTtcblx0XHRyZXR1cm4gY29udHJvbGxlcnM7XG5cdH1cblxuXHQvKipcblx0ICogUmV0dXJucyBhbiBhcnJheSBvZiBmb2xkZXJzIGNvbnRhaW5lZCBieSB0aGlzIEdVSSBhbmQgaXRzIGRlc2NlbmRlbnRzLlxuXHQgKiBAcmV0dXJucyB7R1VJW119XG5cdCAqL1xuXHRmb2xkZXJzUmVjdXJzaXZlKCkge1xuXHRcdGxldCBmb2xkZXJzID0gQXJyYXkuZnJvbSggdGhpcy5mb2xkZXJzICk7XG5cdFx0dGhpcy5mb2xkZXJzLmZvckVhY2goIGYgPT4ge1xuXHRcdFx0Zm9sZGVycyA9IGZvbGRlcnMuY29uY2F0KCBmLmZvbGRlcnNSZWN1cnNpdmUoKSApO1xuXHRcdH0gKTtcblx0XHRyZXR1cm4gZm9sZGVycztcblx0fVxuXG59XG5cbmV4cG9ydCB7IEJvb2xlYW5Db250cm9sbGVyLCBDb2xvckNvbnRyb2xsZXIsIENvbnRyb2xsZXIsIEZ1bmN0aW9uQ29udHJvbGxlciwgR1VJLCBOdW1iZXJDb250cm9sbGVyLCBPcHRpb25Db250cm9sbGVyLCBTdHJpbmdDb250cm9sbGVyLCBHVUkgYXMgZGVmYXVsdCB9O1xuIiwiaW1wb3J0IHR5cGUgeyBBY3RpblN0YXRzIH0gZnJvbSBcIi4vdGVsZW1ldHJ5LWFuYWx5c2lzXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFzc2lmeUNoZWNrcG9pbnQoczogQWN0aW5TdGF0cywgZml4ZWRBcmVhOiBib29sZWFuKTogXCJ2YWxpZFwiIHwgXCJjb250YWN0c1wiIHwgXCJmYXRhbFwiIHtcbiAgY29uc3QgZmluaXRlID0gW1xuICAgIHMuY2VsbC5hcmVhLFxuICAgIHMuY2VsbC5jZW50cm9pZFgsXG4gICAgcy5jZWxsLmNlbnRyb2lkWSxcbiAgICBzLmNlbGwubGVmdCxcbiAgICBzLmNlbGwucmlnaHQsXG4gICAgcy5jZWxsLnRvcCxcbiAgICBzLmNlbGwuYm90dG9tLFxuICAgIHMuYWN0aW5CYWxhbmNlRXJyb3IsXG4gICAgcy5pbnNpZGVQb2x5bWVyQmVhZHMsXG4gICAgcy5pblBvbHltZXIsXG4gICAgcy5jcm9zc2luZ0ZpbGFtZW50Qm9uZHMsXG4gICAgcy5icm9rZW5MaW5rcyxcbiAgICBzLmN5Y2xlcyxcbiAgXS5ldmVyeShOdW1iZXIuaXNGaW5pdGUpO1xuICBpZiAoXG4gICAgIWZpbml0ZSB8fFxuICAgIHMuY2VsbC5hcmVhIDw9IDAgfHxcbiAgICBzLmFjdGluQmFsYW5jZUVycm9yICE9PSAwIHx8XG4gICAgcy5icm9rZW5MaW5rcyAhPT0gMCB8fFxuICAgIHMuY3ljbGVzICE9PSAwIHx8XG4gICAgIU51bWJlci5pc0ludGVnZXIocy5pbnNpZGVQb2x5bWVyQmVhZHMpIHx8XG4gICAgIU51bWJlci5pc0ludGVnZXIocy5pblBvbHltZXIpIHx8XG4gICAgcy5pbnNpZGVQb2x5bWVyQmVhZHMgPCAwIHx8XG4gICAgcy5pbnNpZGVQb2x5bWVyQmVhZHMgPiBzLmluUG9seW1lciB8fFxuICAgICFOdW1iZXIuaXNJbnRlZ2VyKHMuY3Jvc3NpbmdGaWxhbWVudEJvbmRzKSB8fFxuICAgIHMuY3Jvc3NpbmdGaWxhbWVudEJvbmRzIDwgMCB8fFxuICAgIChmaXhlZEFyZWEgJiYgTWF0aC5hYnMocy5jZWxsLmFyZWEgLSAxKSA+IDAuMDAxKVxuICApXG4gICAgcmV0dXJuIFwiZmF0YWxcIjtcbiAgaWYgKHMuY3Jvc3NpbmdGaWxhbWVudEJvbmRzID09PSAwICYmIHMuaW5zaWRlUG9seW1lckJlYWRzID09PSBzLmluUG9seW1lcikgcmV0dXJuIFwidmFsaWRcIjtcbiAgLy8gQ291bnRzIGlkZW50aWZ5IHJlc2lkdWFsIGNvbnRhY3RzLCBub3QgY29ycnVwdGlvbi4gVGhlIHJlcGFpcidzIGRpc3BsYWNlbWVudCxcbiAgLy8gaXRlcmF0aW9uIGFuZCBlbGFwc2VkLXRpbWUgbGltaXRzIGRlY2lkZSB3aGV0aGVyIHRoZXNlIGNhbiBiZSBjb3JyZWN0ZWQuXG4gIHJldHVybiBcImNvbnRhY3RzXCI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjaGVja3BvaW50RGV0YWlscyhzOiBBY3RpblN0YXRzKSB7XG4gIHJldHVybiB7XG4gICAgc3RlcDogcy5zdGVwLFxuICAgIG1hc3M6IHMuYWN0aW5CYWxhbmNlRXJyb3IsXG4gICAgaW5zaWRlRjogcy5pbnNpZGVQb2x5bWVyQmVhZHMsXG4gICAgdG90YWxGOiBzLmluUG9seW1lcixcbiAgICBvdXRzaWRlRjogcy5pblBvbHltZXIgLSBzLmluc2lkZVBvbHltZXJCZWFkcyxcbiAgICBjcm9zc2luZ3M6IHMuY3Jvc3NpbmdGaWxhbWVudEJvbmRzLFxuICAgIGJyb2tlbkxpbmtzOiBzLmJyb2tlbkxpbmtzLFxuICAgIGN5Y2xlczogcy5jeWNsZXMsXG4gICAgYXJlYTogcy5jZWxsLmFyZWEsXG4gICAgY2VudHJvaWRYOiBzLmNlbGwuY2VudHJvaWRYLFxuICAgIGNlbnRyb2lkWTogcy5jZWxsLmNlbnRyb2lkWSxcbiAgfTtcbn1cblxudHlwZSBEZXBlbmRlbmNpZXMgPSB7XG4gIGluc3BlY3Q6ICgpID0+IFByb21pc2U8QWN0aW5TdGF0cz47XG4gIGJlZ2luOiAoKSA9PiBQcm9taXNlPHZvaWQ+O1xuICByZXBhaXI6IChpdGVyYXRpb25zOiBudW1iZXIpID0+IFByb21pc2U8bnVtYmVyPjtcbiAgcm9sbGJhY2s6ICgpID0+IFByb21pc2U8dm9pZD47XG4gIGRpc3Bvc2U6ICgpID0+IHZvaWQ7XG4gIGZpeGVkQXJlYTogKCkgPT4gYm9vbGVhbjtcbiAgbWF4RGlzcGxhY2VtZW50OiAoKSA9PiBudW1iZXI7XG4gIG5vdzogKCkgPT4gbnVtYmVyO1xuICBub3RpY2U6IChtZXNzYWdlOiBzdHJpbmcpID0+IHZvaWQ7XG4gIGZhaWw6IChlcnJvcjogdW5rbm93bikgPT4gdm9pZDtcbn07XG5leHBvcnQgdHlwZSBSZWNvdmVyeVJlY29yZCA9IHtcbiAgdHJpZ2dlclN0ZXA6IG51bWJlcjtcbiAgY3VycmVudFN0ZXA/OiBudW1iZXI7XG4gIGluaXRpYWxDcm9zc2luZ3M6IG51bWJlcjtcbiAgaW5pdGlhbE91dHNpZGU6IG51bWJlcjtcbiAgbGF0ZXN0PzogUmV0dXJuVHlwZTx0eXBlb2YgY2hlY2twb2ludERldGFpbHM+O1xuICAvLyBgbGF0ZXN0YCBkZXNjcmliZXMgdGhlIGxhc3QgYXR0ZW1wdGVkIHJlcGFpciwgbm90IG5lY2Vzc2FyaWx5IHRoZSBidWZmZXJzXG4gIC8vIGV4cG9ydGVkIGFmdGVyIGEgZmFpbHVyZTogcm9sbGJhY2sgcmVzdG9yZXMgdGhlIHByZS1yZXBhaXIgZ2VvbWV0cnkuXG4gIHJvbGxiYWNrPzogXCJyZXN0b3JlZFwiIHwgXCJmYWlsZWRcIjtcbiAgcGFzc2VzOiBudW1iZXI7XG4gIG91dGNvbWU6IFwiY2hlY2tpbmdcIiB8IFwiZnJlc2gtc3RhdGUtY2xlYW5cIiB8IFwiY29ycmVjdGVkXCIgfCBcImZhaWxlZFwiO1xuICBtYXhEaXNwbGFjZW1lbnQ6IG51bWJlcjtcbiAgZWxhcHNlZE1zPzogbnVtYmVyO1xuICBlcnJvcj86IHN0cmluZztcbn07XG5cbi8vIENhbGxlZCBzeW5jaHJvbm91c2x5IGZyb20gdGhlIGFzeW5jaHJvbm91cyBkaWFnbm9zdGljIGNhbGxiYWNrLCBidXQgbmV2ZXJcbi8vIGF3YWl0ZWQgYnkgdGhhdCBjYWxsYmFjay4gVGhlIGFjdGl2ZSBmbGFnIGZyZWV6ZXMgbmV3IHBoeXNpY3Mgc3VibWlzc2lvbnMuXG5leHBvcnQgY2xhc3MgQ29udGFjdFJlY292ZXJ5IHtcbiAgYWN0aXZlID0gZmFsc2U7XG4gIHJlYWRvbmx5IGhpc3Rvcnk6IFJlY292ZXJ5UmVjb3JkW10gPSBbXTtcbiAgcHJpdmF0ZSBwZW5kaW5nOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGVwczogRGVwZW5kZW5jaWVzO1xuICBjb25zdHJ1Y3RvcihkZXBzOiBEZXBlbmRlbmNpZXMpIHtcbiAgICB0aGlzLmRlcHMgPSBkZXBzO1xuICB9XG4gIHdhaXQoKSB7XG4gICAgcmV0dXJuIHRoaXMucGVuZGluZyA/PyBQcm9taXNlLnJlc29sdmUoKTtcbiAgfVxuICByZXF1ZXN0KHRyaWdnZXI6IEFjdGluU3RhdHMpIHtcbiAgICBpZiAodGhpcy5hY3RpdmUpIHJldHVybiB0aGlzLndhaXQoKTtcbiAgICB0aGlzLmFjdGl2ZSA9IHRydWU7XG4gICAgY29uc3QgZCA9IHRoaXMuZGVwcyxcbiAgICAgIHN0YXJ0ZWQgPSBkLm5vdygpO1xuICAgIGNvbnN0IHJlY29yZDogUmVjb3ZlcnlSZWNvcmQgPSB7XG4gICAgICB0cmlnZ2VyU3RlcDogdHJpZ2dlci5zdGVwLFxuICAgICAgaW5pdGlhbENyb3NzaW5nczogdHJpZ2dlci5jcm9zc2luZ0ZpbGFtZW50Qm9uZHMsXG4gICAgICBpbml0aWFsT3V0c2lkZTogdHJpZ2dlci5pblBvbHltZXIgLSB0cmlnZ2VyLmluc2lkZVBvbHltZXJCZWFkcyxcbiAgICAgIHBhc3NlczogMCxcbiAgICAgIG91dGNvbWU6IFwiY2hlY2tpbmdcIixcbiAgICAgIG1heERpc3BsYWNlbWVudDogMCxcbiAgICB9O1xuICAgIHRoaXMuaGlzdG9yeS5wdXNoKHJlY29yZCk7XG4gICAgaWYgKHRoaXMuaGlzdG9yeS5sZW5ndGggPiAzMikgdGhpcy5oaXN0b3J5LnNoaWZ0KCk7XG4gICAgbGV0IGJhY2tlZFVwID0gZmFsc2U7XG4gICAgY29uc3QgY2hlY2tCdWRnZXQgPSAoKSA9PiB7XG4gICAgICBpZiAoZC5ub3coKSAtIHN0YXJ0ZWQgPiA1MDAwKSB0aHJvdyBFcnJvcihcIkNvbnRhY3QgcmVjb3ZlcnkgZXhjZWVkZWQgaXRzIHRpbWUgYnVkZ2V0XCIpO1xuICAgIH07XG4gICAgY29uc3QgcnVuID0gYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgZC5ub3RpY2UoYFJlY2hlY2tpbmcgY29udGFjdHM6ICR7cmVjb3JkLmluaXRpYWxPdXRzaWRlfSBvdXRzaWRlIGJlYWQocyksICR7dHJpZ2dlci5jcm9zc2luZ0ZpbGFtZW50Qm9uZHN9IGNyb3NzaW5nKHMp4oCmYCk7XG4gICAgICAgIGxldCBzdGF0ZSA9IGF3YWl0IGQuaW5zcGVjdCgpO1xuICAgICAgICByZWNvcmQubGF0ZXN0ID0gY2hlY2twb2ludERldGFpbHMoc3RhdGUpO1xuICAgICAgICBjaGVja0J1ZGdldCgpO1xuICAgICAgICByZWNvcmQuY3VycmVudFN0ZXAgPSBzdGF0ZS5zdGVwO1xuICAgICAgICBsZXQga2luZCA9IGNsYXNzaWZ5Q2hlY2twb2ludChzdGF0ZSwgZC5maXhlZEFyZWEoKSk7XG4gICAgICAgIGlmIChraW5kID09PSBcInZhbGlkXCIpIHtcbiAgICAgICAgICByZWNvcmQub3V0Y29tZSA9IFwiZnJlc2gtc3RhdGUtY2xlYW5cIjtcbiAgICAgICAgICBkLm5vdGljZShcIkN1cnJlbnQgc3RhdGUgdmVyaWZpZWQ7IGNvbnRpbnVpbmcuXCIpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoa2luZCAhPT0gXCJjb250YWN0c1wiKSB0aHJvdyBFcnJvcihgQ3VycmVudCBzdGF0ZSBoYXMgYSBub24tY29udGFjdCBpbnZhcmlhbnQgZmFpbHVyZTogJHtKU09OLnN0cmluZ2lmeShyZWNvcmQubGF0ZXN0KX1gKTtcbiAgICAgICAgYXdhaXQgZC5iZWdpbigpO1xuICAgICAgICBiYWNrZWRVcCA9IHRydWU7XG4gICAgICAgIGZvciAoY29uc3QgaXRlcmF0aW9ucyBvZiBbNCwgOCwgMTYsIDMyXSkge1xuICAgICAgICAgIGNoZWNrQnVkZ2V0KCk7XG4gICAgICAgICAgZC5ub3RpY2UoYENvcnJlY3RpbmcgY29udGFjdCByZXNpZHVhbHMgKCR7cmVjb3JkLnBhc3NlcyArIGl0ZXJhdGlvbnN9IGV4dHJhIHBhc3NlcynigKZgKTtcbiAgICAgICAgICByZWNvcmQubWF4RGlzcGxhY2VtZW50ID0gYXdhaXQgZC5yZXBhaXIoaXRlcmF0aW9ucyk7XG4gICAgICAgICAgcmVjb3JkLnBhc3NlcyArPSBpdGVyYXRpb25zO1xuICAgICAgICAgIGlmICghTnVtYmVyLmlzRmluaXRlKHJlY29yZC5tYXhEaXNwbGFjZW1lbnQpIHx8IHJlY29yZC5tYXhEaXNwbGFjZW1lbnQgPiBkLm1heERpc3BsYWNlbWVudCgpKVxuICAgICAgICAgICAgdGhyb3cgRXJyb3IoXCJDb250YWN0IGNvcnJlY3Rpb24gZXhjZWVkZWQgaXRzIGRpc3BsYWNlbWVudCBidWRnZXRcIik7XG4gICAgICAgICAgc3RhdGUgPSBhd2FpdCBkLmluc3BlY3QoKTtcbiAgICAgICAgICByZWNvcmQubGF0ZXN0ID0gY2hlY2twb2ludERldGFpbHMoc3RhdGUpO1xuICAgICAgICAgIGNoZWNrQnVkZ2V0KCk7XG4gICAgICAgICAgaWYgKHN0YXRlLnN0ZXAgIT09IHJlY29yZC5jdXJyZW50U3RlcCkgdGhyb3cgRXJyb3IoXCJQaHlzaWNzIGFkdmFuY2VkIGR1cmluZyBjb250YWN0IHJlY292ZXJ5XCIpO1xuICAgICAgICAgIGtpbmQgPSBjbGFzc2lmeUNoZWNrcG9pbnQoc3RhdGUsIGQuZml4ZWRBcmVhKCkpO1xuICAgICAgICAgIGlmIChraW5kID09PSBcInZhbGlkXCIpIHtcbiAgICAgICAgICAgIHJlY29yZC5vdXRjb21lID0gXCJjb3JyZWN0ZWRcIjtcbiAgICAgICAgICAgIGQubm90aWNlKGBDb250YWN0cyBjb3JyZWN0ZWQgYW5kIHZlcmlmaWVkICgke3JlY29yZC5wYXNzZXN9IHBhc3NlcykuYCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChraW5kICE9PSBcImNvbnRhY3RzXCIpIHRocm93IEVycm9yKGBDb250YWN0IGNvcnJlY3Rpb24gY2hhbmdlZCBhbm90aGVyIGludmFyaWFudDogJHtKU09OLnN0cmluZ2lmeShyZWNvcmQubGF0ZXN0KX1gKTtcbiAgICAgICAgfVxuICAgICAgICB0aHJvdyBFcnJvcihgQ29udGFjdCBjb3JyZWN0aW9uIGRpZCBub3QgY29udmVyZ2Ugd2l0aGluIDYwIGV4dHJhIHBhc3NlczogJHtKU09OLnN0cmluZ2lmeShyZWNvcmQubGF0ZXN0KX1gKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHJlY29yZC5vdXRjb21lID0gXCJmYWlsZWRcIjtcbiAgICAgICAgcmVjb3JkLmVycm9yID0gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yLm1lc3NhZ2UgOiBTdHJpbmcoZXJyb3IpO1xuICAgICAgICBpZiAoYmFja2VkVXApIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgYXdhaXQgZC5yb2xsYmFjaygpO1xuICAgICAgICAgICAgcmVjb3JkLnJvbGxiYWNrID0gXCJyZXN0b3JlZFwiO1xuICAgICAgICAgIH0gY2F0Y2ggKHJvbGxiYWNrRXJyb3IpIHtcbiAgICAgICAgICAgIHJlY29yZC5yb2xsYmFjayA9IFwiZmFpbGVkXCI7XG4gICAgICAgICAgICByZWNvcmQuZXJyb3IgKz0gYDsgcm9sbGJhY2sgZmFpbGVkOiAke1N0cmluZyhyb2xsYmFja0Vycm9yKX1gO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBkLmZhaWwobmV3IEVycm9yKHJlY29yZC5lcnJvcikpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgZC5kaXNwb3NlKCk7XG4gICAgICAgIHJlY29yZC5lbGFwc2VkTXMgPSBkLm5vdygpIC0gc3RhcnRlZDtcbiAgICAgICAgdGhpcy5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMucGVuZGluZyA9IHJ1bigpO1xuICAgIHJldHVybiB0aGlzLnBlbmRpbmc7XG4gIH1cbn1cbiIsImltcG9ydCB7IHBvbHlnb25PY2N1cGFuY3ksIHBvbHlnb25Cb25kQ3Jvc3NpbmcgfSBmcm9tIFwiLi9vY2N1cGFuY3lcIjtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHRlc3RFbmNsb3N1cmUoXG4gIGRldmljZTogR1BVRGV2aWNlLFxuICBidWZmZXJzOiB7IGFjdGluOiBHUFVCdWZmZXI7IG1lbWJyYW5lOiBHUFVCdWZmZXIgfSxcbiAgY291bnRzOiB7IGFjdGluOiBudW1iZXI7IG1lbWJyYW5lOiBudW1iZXIgfSxcbiAgZGlzcGF0Y2g6ICgpID0+IHZvaWQsXG4gIGNvbmZpZ3VyZTogKGZpeGVkQXJlYTogYm9vbGVhbiwgcmVmZXJlbmNlQXJlYTogbnVtYmVyKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgY2hlY2tzOiB7IG5hbWU6IHN0cmluZzsgcGFzc2VkOiBib29sZWFuIH1bXSA9IFtdO1xuICBjb25zdCBhc3NlcnQgPSAobmFtZTogc3RyaW5nLCBjb25kaXRpb246IGJvb2xlYW4pID0+IHtcbiAgICBjaGVja3MucHVzaCh7IG5hbWUsIHBhc3NlZDogY29uZGl0aW9uIH0pO1xuICAgIGlmICghY29uZGl0aW9uKSB0aHJvdyBuZXcgRXJyb3IoYEVuY2xvc3VyZSBmaXh0dXJlIGZhaWxlZDogJHtuYW1lfWApO1xuICB9O1xuICBjb25zdCByZWFkID0gYXN5bmMgKGJ1ZmZlcjogR1BVQnVmZmVyKSA9PiB7XG4gICAgY29uc3Qgc3RhZ2UgPSBkZXZpY2UuY3JlYXRlQnVmZmVyKHsgc2l6ZTogYnVmZmVyLnNpemUsIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5DT1BZX0RTVCB8IEdQVUJ1ZmZlclVzYWdlLk1BUF9SRUFEIH0pO1xuICAgIGNvbnN0IGVuY29kZXIgPSBkZXZpY2UuY3JlYXRlQ29tbWFuZEVuY29kZXIoKTtcbiAgICBlbmNvZGVyLmNvcHlCdWZmZXJUb0J1ZmZlcihidWZmZXIsIDAsIHN0YWdlLCAwLCBidWZmZXIuc2l6ZSk7XG4gICAgZGV2aWNlLnF1ZXVlLnN1Ym1pdChbZW5jb2Rlci5maW5pc2goKV0pO1xuICAgIGF3YWl0IHN0YWdlLm1hcEFzeW5jKEdQVU1hcE1vZGUuUkVBRCk7XG4gICAgY29uc3QgZGF0YSA9IHN0YWdlLmdldE1hcHBlZFJhbmdlKCkuc2xpY2UoMCk7XG4gICAgc3RhZ2UudW5tYXAoKTtcbiAgICBzdGFnZS5kZXN0cm95KCk7XG4gICAgcmV0dXJuIGRhdGE7XG4gIH07XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChwb2x5Z29uOiBudW1iZXJbXVtdLCBwb2ludHM6IG51bWJlcltdW10sIGZpeGVkQXJlYSA9IGZhbHNlLCByZWZlcmVuY2VBcmVhID0gNDAwKSA9PiB7XG4gICAgY29uc3QgbWVtID0gbmV3IEFycmF5QnVmZmVyKGJ1ZmZlcnMubWVtYnJhbmUuc2l6ZSksXG4gICAgICBtZiA9IG5ldyBGbG9hdDMyQXJyYXkobWVtKSxcbiAgICAgIG11ID0gbmV3IFVpbnQzMkFycmF5KG1lbSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudHMubWVtYnJhbmU7IGkrKykge1xuICAgICAgLy8gRGVuc2UgaG9yaXpvbnRhbCBlZGdlcyBhbHNvIG92ZXJmbG93IHRoZSBzaG9ydGxpc3RzLCBleGVyY2lzaW5nIHRoZWlyXG4gICAgICAvLyBjb21wbGV0ZS1wb2x5Z29uIGZhbGxiYWNrIHJhdGhlciB0aGFuIG9ubHkgc3BhcnNlIGhhcHB5LXBhdGggYmlucy5cbiAgICAgIGNvbnN0IGF0ID0gKGkgKiBwb2x5Z29uLmxlbmd0aCkgLyBjb3VudHMubWVtYnJhbmU7XG4gICAgICBjb25zdCBlZGdlID0gTWF0aC5mbG9vcihhdCk7XG4gICAgICBjb25zdCBhID0gcG9seWdvbltlZGdlXSxcbiAgICAgICAgYiA9IHBvbHlnb25bKGVkZ2UgKyAxKSAlIHBvbHlnb24ubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHAgPSBbYVswXSArIChiWzBdIC0gYVswXSkgKiAoYXQgLSBlZGdlKSwgYVsxXSArIChiWzFdIC0gYVsxXSkgKiAoYXQgLSBlZGdlKV07XG4gICAgICBtdVtpICogMTBdID0gaTtcbiAgICAgIG11W2kgKiAxMCArIDZdID0gKGkgKyAxKSAlIGNvdW50cy5tZW1icmFuZTtcbiAgICAgIG11W2kgKiAxMCArIDddID0gKGkgKyBjb3VudHMubWVtYnJhbmUgLSAxKSAlIGNvdW50cy5tZW1icmFuZTtcbiAgICAgIG1mW2kgKiAxMCArIDJdID0gcFswXTtcbiAgICAgIG1mW2kgKiAxMCArIDNdID0gcFsxXTtcbiAgICB9XG4gICAgY29uc3QgYWN0aW4gPSBuZXcgQXJyYXlCdWZmZXIoYnVmZmVycy5hY3Rpbi5zaXplKSxcbiAgICAgIGFmID0gbmV3IEZsb2F0MzJBcnJheShhY3RpbiksXG4gICAgICBhdSA9IG5ldyBVaW50MzJBcnJheShhY3Rpbik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudHMuYWN0aW47IGkrKykge1xuICAgICAgYXVbaSAqIDEwXSA9IGF1W2kgKiAxMCArIDZdID0gYXVbaSAqIDEwICsgN10gPSBpO1xuICAgIH1cbiAgICBwb2ludHMuZm9yRWFjaCgoW3gsIHldLCBpKSA9PiB7XG4gICAgICBhZltpICogMTAgKyAyXSA9IHg7XG4gICAgICBhZltpICogMTAgKyAzXSA9IHk7XG4gICAgICBhdVtpICogMTAgKyA2XSA9IGkgPT09IDAgPyAwIDogaSAtIDE7XG4gICAgICBhdVtpICogMTAgKyA3XSA9IGkgPT09IHBvaW50cy5sZW5ndGggLSAxID8gaSA6IGkgKyAxO1xuICAgIH0pO1xuICAgIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihidWZmZXJzLm1lbWJyYW5lLCAwLCBtZW0pO1xuICAgIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihidWZmZXJzLmFjdGluLCAwLCBhY3Rpbik7XG4gICAgY29uZmlndXJlKGZpeGVkQXJlYSwgcmVmZXJlbmNlQXJlYSk7XG4gICAgZGlzcGF0Y2goKTtcbiAgICBhd2FpdCBkZXZpY2UucXVldWUub25TdWJtaXR0ZWRXb3JrRG9uZSgpO1xuICAgIHJldHVybiB7IGFjdGluOiBuZXcgRmxvYXQzMkFycmF5KGF3YWl0IHJlYWQoYnVmZmVycy5hY3RpbikpLCBtZW1icmFuZTogbmV3IEZsb2F0MzJBcnJheShhd2FpdCByZWFkKGJ1ZmZlcnMubWVtYnJhbmUpKSB9O1xuICB9O1xuICBsZXQgcmVzdWx0ID0gYXdhaXQgcnVuKFxuICAgIFtcbiAgICAgIFswLCAwXSxcbiAgICAgIFsyMCwgMF0sXG4gICAgICBbMjAsIDIwXSxcbiAgICAgIFswLCAyMF0sXG4gICAgXSxcbiAgICBbXG4gICAgICBbMjUsIDFdLFxuICAgICAgWzI2LCAxXSxcbiAgICBdXG4gICk7XG4gIGxldCBpbnNpZGUgPSBwb2x5Z29uT2NjdXBhbmN5KHJlc3VsdC5tZW1icmFuZSwgMTAsIHRydWUpO1xuICBhc3NlcnQoXCJlc2NhcGVkIGZpbGFtZW50IGJlYWRzIGFyZSBwcm9qZWN0ZWQgaW5zaWRlXCIsIGluc2lkZShyZXN1bHQuYWN0aW5bMl0sIHJlc3VsdC5hY3RpblszXSkgJiYgaW5zaWRlKHJlc3VsdC5hY3RpblsxMl0sIHJlc3VsdC5hY3RpblsxM10pKTtcbiAgbGV0IHdvcmRzID0gbmV3IFVpbnQzMkFycmF5KHJlc3VsdC5hY3Rpbi5idWZmZXIpO1xuICBhc3NlcnQoXG4gICAgXCJjb250YWN0IHByZXNlcnZlcyBjb25uZWN0aXZpdHkgYW5kIGZpbml0ZSByZXNlcnZvaXIgYW1vdW50XCIsXG4gICAgd29yZHNbN10gPT09IDEgJiZcbiAgICAgIHdvcmRzWzE2XSA9PT0gMCAmJlxuICAgICAgQXJyYXkuZnJvbSh7IGxlbmd0aDogY291bnRzLmFjdGluIC0gMiB9LCAoXywgaykgPT4gayArIDIpLmV2ZXJ5KChpKSA9PiB3b3Jkc1tpICogMTAgKyA2XSA9PT0gaSAmJiB3b3Jkc1tpICogMTAgKyA3XSA9PT0gaSlcbiAgKTtcbiAgcmVzdWx0ID0gYXdhaXQgcnVuKFxuICAgIFtcbiAgICAgIFswLCAwXSxcbiAgICAgIFs4LCAwXSxcbiAgICAgIFs4LCAzXSxcbiAgICAgIFszLCAzXSxcbiAgICAgIFszLCA4XSxcbiAgICAgIFswLCA4XSxcbiAgICBdLFxuICAgIFtcbiAgICAgIFs3LCAxXSxcbiAgICAgIFsxLCA3XSxcbiAgICBdXG4gICk7XG4gIGluc2lkZSA9IHBvbHlnb25PY2N1cGFuY3kocmVzdWx0Lm1lbWJyYW5lLCAxMCwgdHJ1ZSk7XG4gIGNvbnN0IGNyb3NzaW5nID0gcG9seWdvbkJvbmRDcm9zc2luZyhyZXN1bHQubWVtYnJhbmUpO1xuICBhc3NlcnQoXG4gICAgXCJpbnRlcmlvciBlbmRwb2ludHMgY2Fubm90IGJyaWRnZSBhY3Jvc3MgYSBjb25jYXZlIGV4dGVyaW9yXCIsXG4gICAgaW5zaWRlKHJlc3VsdC5hY3RpblsxMl0sIHJlc3VsdC5hY3RpblsxM10pICYmICFjcm9zc2luZyhyZXN1bHQuYWN0aW5bMl0sIHJlc3VsdC5hY3RpblszXSwgcmVzdWx0LmFjdGluWzEyXSwgcmVzdWx0LmFjdGluWzEzXSlcbiAgKTtcbiAgcmVzdWx0ID0gYXdhaXQgcnVuKFxuICAgIFtcbiAgICAgIFswLCAwXSxcbiAgICAgIFsyMCwgMF0sXG4gICAgICBbMjAsIDIwXSxcbiAgICAgIFswLCAyMF0sXG4gICAgXSxcbiAgICBbXSxcbiAgICB0cnVlLFxuICAgIDkwMFxuICApO1xuICBsZXQgYXJlYTIgPSAwLFxuICAgIGN4ID0gMCxcbiAgICBjeSA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnRzLm1lbWJyYW5lOyBpKyspIHtcbiAgICBjb25zdCBqID0gKGkgKyAxKSAlIGNvdW50cy5tZW1icmFuZTtcbiAgICBjb25zdCBheCA9IHJlc3VsdC5tZW1icmFuZVtpICogMTAgKyAyXSxcbiAgICAgIGF5ID0gcmVzdWx0Lm1lbWJyYW5lW2kgKiAxMCArIDNdO1xuICAgIGNvbnN0IGJ4ID0gcmVzdWx0Lm1lbWJyYW5lW2ogKiAxMCArIDJdLFxuICAgICAgYnkgPSByZXN1bHQubWVtYnJhbmVbaiAqIDEwICsgM107XG4gICAgY29uc3QgY3Jvc3MgPSBheCAqIGJ5IC0gYXkgKiBieDtcbiAgICBhcmVhMiArPSBjcm9zcztcbiAgICBjeCArPSAoYXggKyBieCkgKiBjcm9zcztcbiAgICBjeSArPSAoYXkgKyBieSkgKiBjcm9zcztcbiAgfVxuICBhc3NlcnQoXCJhcmVhIGNsb3N1cmUgcmVhY2hlcyB0aGUgZGVjbGFyZWQgcmVmZXJlbmNlIGFyZWFcIiwgTWF0aC5hYnMoYXJlYTIgLyAyIC0gOTAwKSA8IDAuMDIpO1xuICBhc3NlcnQoXCJhcmVhIGNsb3N1cmUgcHJlc2VydmVzIHRoZSBjdXJyZW50IGdlb21ldHJpYyBjZW50cm9pZFwiLCBNYXRoLmFicyhjeCAvICgzICogYXJlYTIpIC0gMTApIDwgMC4wMDEgJiYgTWF0aC5hYnMoY3kgLyAoMyAqIGFyZWEyKSAtIDEwKSA8IDAuMDAxKTtcbiAgd29yZHMgPSBuZXcgVWludDMyQXJyYXkocmVzdWx0LmFjdGluLmJ1ZmZlcik7XG4gIGFzc2VydChcbiAgICBcImdlb21ldHJ5IGNoYW5nZXMgZG8gbm90IG1hbnVmYWN0dXJlIG9yIGRpc2NhcmQgRy1hY3RpblwiLFxuICAgIEFycmF5LmZyb20oeyBsZW5ndGg6IGNvdW50cy5hY3RpbiB9LCAoXywgaSkgPT4gaSkuZXZlcnkoKGkpID0+IHdvcmRzW2kgKiAxMCArIDZdID09PSBpICYmIHdvcmRzW2kgKiAxMCArIDddID09PSBpKVxuICApO1xuICByZXR1cm4gY2hlY2tzO1xufVxuIiwiaW1wb3J0IEdVSSBmcm9tIFwibGlsLWd1aVwiO1xuaW1wb3J0IHsgcmVxdWVzdERldmljZSwgY29uZmlndXJlQ2FudmFzLCBjcmVhdGVTaGFkZXIsIHNldHVwSW50ZXJhY3Rpb25zLCBzZXR1cFRleHR1cmVzLCBnZXRSYW5kb21WYWx1ZXMgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHJlbmRlckNvZGUgZnJvbSBcIi4vc2hhZGVycy9yZW5kZXIud2dzbFwiO1xuaW1wb3J0IHNpbXVsYXRlQ29kZSBmcm9tIFwiLi9zaGFkZXJzL3NpbXVsYXRlLndnc2xcIjtcbmltcG9ydCB7IGNyZWF0ZVNpbXVsYXRpb25QaXBlbGluZXMsIHJ1blNpbXVsYXRpb25TdGVwLCBydW5FbmNsb3N1cmUsIHJ1bkNvbnRhY3RSZXBhaXIgfSBmcm9tIFwiLi9zaW11bGF0ZVwiO1xuaW1wb3J0IHsgQ29udGFjdFJlY292ZXJ5LCBjbGFzc2lmeUNoZWNrcG9pbnQgfSBmcm9tIFwiLi9jb250YWN0LXJlY292ZXJ5XCI7XG5cbi8vIEltcG9ydCBzaGFkZXIgaW5jbHVkZXNcbmltcG9ydCBiaW5kaW5nc0NvZGUgZnJvbSBcIi4vc2hhZGVycy9pbmNsdWRlcy9iaW5kaW5ncy53Z3NsXCI7XG5pbXBvcnQgdGV4dHVyZXNDb2RlIGZyb20gXCIuL3NoYWRlcnMvaW5jbHVkZXMvdGV4dHVyZXMud2dzbFwiO1xuaW1wb3J0IGJ1ZmZlcnNDb2RlIGZyb20gXCIuL3NoYWRlcnMvaW5jbHVkZXMvYnVmZmVycy53Z3NsXCI7XG5pbXBvcnQgcmFuZG9tQ29kZSBmcm9tIFwiLi9zaGFkZXJzL2luY2x1ZGVzL3JhbmRvbS53Z3NsXCI7XG5pbXBvcnQgYWN0b215b3NpbkNvZGUgZnJvbSBcIi4vc2hhZGVycy9pbmNsdWRlcy9hY3RvbXlvc2luLndnc2xcIjtcbmltcG9ydCBlbmNsb3N1cmVDb2RlIGZyb20gXCIuL3NoYWRlcnMvaW5jbHVkZXMvZW5jbG9zdXJlLndnc2xcIjtcbmltcG9ydCB7IFJlbmRlck1vZHVsZSB9IGZyb20gXCIuL3JlbmRlclwiO1xuaW1wb3J0IHsgU3Byb3V0U2NoZWR1bGVyLCBNQVhfU1BST1VUX1NJVEVTIH0gZnJvbSBcIi4vc3Byb3V0c1wiO1xuaW1wb3J0IHsgQWN0aW5UZWxlbWV0cnkgfSBmcm9tIFwiLi90ZWxlbWV0cnlcIjtcbmltcG9ydCB7IHNlZWRlZFJhbmRvbSB9IGZyb20gXCIuL3JhbmRvbVwiO1xuaW1wb3J0IHsgdGVzdE1lY2hhbmljcyB9IGZyb20gXCIuL21lY2hhbmljcy10ZXN0XCI7XG5pbXBvcnQgeyB0ZXN0RW5jbG9zdXJlIH0gZnJvbSBcIi4vZW5jbG9zdXJlLXRlc3RcIjtcbmltcG9ydCB7IHRlc3RSZW5ld2FsIH0gZnJvbSBcIi4vcmVuZXdhbC10ZXN0XCI7XG5pbXBvcnQgeyBGcmFtZUJ1ZGdldCwgTGl2ZVBlcmZvcm1hbmNlIH0gZnJvbSBcIi4vcmVhbHRpbWVcIjtcblxuLy8gU2hhZGVyIGluY2x1ZGVzIG1hcHBpbmdcbmNvbnN0IHNoYWRlckluY2x1ZGVzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiaW5kaW5nczogYmluZGluZ3NDb2RlLFxuICB0ZXh0dXJlczogdGV4dHVyZXNDb2RlLFxuICBidWZmZXJzOiBidWZmZXJzQ29kZSxcbiAgcmFuZG9tOiByYW5kb21Db2RlLFxuICBhY3RvbXlvc2luOiBhY3RvbXlvc2luQ29kZSxcbiAgZW5jbG9zdXJlOiBlbmNsb3N1cmVDb2RlLFxufTtcblxuLy8gU2l6ZXMgaW4gYnl0ZXMgLSB1c2VmdWwgZm9yIGNhbGN1bGF0aW5nIGJ1ZmZlciBzaXplcyBhbmQgb2Zmc2V0c1xuY29uc3Qgc2l6ZTMyID0gNDsgLy8gc2l6ZSBvZiBhIDMyLWJpdCBmbG9hdCBvciBpbnRcblxuLy8gVW5pZm9ybSB2YWx1ZXMgY29udGFpbmVyXG5jb25zdCB1bmlmb3JtcyA9IHtcbiAgY29tcHV0ZVN0ZXBzUGVyRnJhbWU6IDQsXG4gIHRhcmdldEZQUzogNjAsXG4gIHNpbXVsYXRpb25TY2FsZTogMS4wLCAvLyB0ZXh0dXJlIHBpeGVscyBwZXIgc2NyZWVuIChDU1MpIHBpeGVsOyB0aGUgY2VsbCBzY2FsZXMgd2l0aCBpdCBpbiBwaXhlbHMsIHNvIGl0IGxvb2tzIHRoZSBzYW1lIHNpemUgb24gc2NyZWVuXG4gIGFjdGluQ291bnQ6IDEgKiAyNTYgKiAyNTYsIC8vIDQwMDAgaXMgbWluaW11bSBmb3IgbmljZSBhY3Rpb24uXG4gIG1lbWJyYW5lQ291bnQ6IDYgKiAyNTYsXG4gIHN0aWZmbmVzczogMC41LFxuICBmb29kTmVhcmJ5VGhyZXNob2xkOiAwLjAwMSxcbiAgZGlzY29ubmVjdGlvblByb2JhYmlsaXR5OiAwLjAwNixcbiAgbW9ub21lck1lbWJyYW5lUmVwdWxzaW9uOiAwLjA5LCAvLyBob3cgaGFyZCBtb25vbWVycyBhcmUgcHVzaGVkIG9mZiB0aGUgbWVtYnJhbmU6IDEuMCBsZWF2ZXMgYSB+OCBweCBnYXAsIDAuMSBhYm91dCA0IHB4XG4gIHBvbHltZXJSZXB1bHNpb246IDAuNDIyLFxuICBzdGVyaWNTYW1wbGluZ1JhbmdlOiAyLFxuICBhY3RpbkNvaGVzaW9uUmFuZ2U6IDEsXG4gIGJpbmRQcm9iOiAwLjAzLFxuICBiaW5kTGVuZ3RoRmxvb3I6IDIsIC8vIGZpbGFtZW50cyBzaG9ydGVyIHRoYW4gdGhpcyBiaW5kIGF0IGJpbmRQcm9iICogdGhpcyAoYSBsb25lIG1vbm9tZXIgYXQgYmluZFByb2IpOyBsb25nZXIgb25lcyBhdCBiaW5kUHJvYiAqIGxlbmd0aFxuICBiaW5kTGVuZ3RoU2F0dXJhdGlvbjogMjAsIC8vIGZpbGFtZW50cyBsb25nZXIgdGhhbiB0aGlzIGJpbmQgbm8gbW9yZSByZWFkaWx5IChtYXggNjQpXG4gIGFjdGluU3RlcmljRm9yY2U6IDAuMixcbiAgZXF1aWxpYnJpdW1MaW5lRGlzdGFuY2U6IDIuMCwgLy8gYWN0aW4gcmVzdCBsZW5ndGggaW4gcGl4ZWxzOyBzZXRzIGZpbGFtZW50IHNwYWNpbmcgbm93IHRoYXQgYSBmaWxhbWVudCBkb2Vzbid0IHJlcGVsIGl0c2VsZlxuICBtb3ZlbWVudE1vZGU6IDAsIC8vIElkbGU6IHBvbHltZXJpemF0aW9uIG9ubHkgY29tZXMgZnJvbSB0aGUgc3Byb3V0IHNpdGVzXG4gIG1lbWJyYW5lUmVzdExlbmd0aDogMi4wIC8gMy4wLCAvLyB3aXRoIDZ4IHRoZSBvcmlnaW5hbCAyNTYgbm9kZXMgYXQgcmVzdCBsZW5ndGggMiB0aGUgY2VsbCBpcyAyeCB3aWRlciBpbiBwaXhlbHMsIG1hdGNoaW5nIHNpbXVsYXRpb25TY2FsZVxuICBtZW1icmFuZVN0aWZmbmVzczogMy4wLCAvLyBob3cgaGFyZCBhIHN0cmV0Y2hlZCBtZW1icmFuZSBwdWxscyBpbiwgYWxvbmcgaXRzIGN1cnZhdHVyZVxuICBsYW1lbGxpcG9kaXVtU3RyZW5ndGg6IDAuMTUsIC8vIHBvbHltZXJpemF0aW9uIGZpZWxkIGVtaXR0ZWQgYnkgdGhlIGZyb250IG9mIHRoZSBtZW1icmFuZSwgd2hlcmUgZmlsYW1lbnRzIGFsc28gYnJhbmNoOyAwID0gb2ZmXG4gIGxhbWVsbGlwb2RpdW1XaWR0aDogMC4wMzYsIC8vIGZyYWN0aW9uIG9mIHRoZSBtZW1icmFuZSwgY2VudGVyZWQgb24gdGhlIGZyb250ICh0aGUgcmlnaHQgc2lkZSBhdCByZXNldCksIHRoYXQgZW1pdHMgaXRcbiAgbGFtZWxsaXBvZGl1bUZpZWxkRGVjYXk6IDAuOTgsIC8vIHBlci1zdGVwIGRlY2F5IG9mIHRoYXQgZmllbGRcbiAgYnJhbmNoUHJvYmFiaWxpdHk6IDAuMDEsIC8vIHBlciBzdGVwLCBmb3IgYSBtb25vbWVyIG5leHQgdG8gYSBmaWxhbWVudCBpbiB0aGUgbGFtZWxsaXBvZGl1bSBmaWVsZCBhdCBzdHJlbmd0aCAxXG4gIGRlYnJhbmNoUHJvYmFiaWxpdHk6IDAuMDAwNSwgLy8gcGVyIHN0ZXAsIGZvciBlYWNoIGJyYW5jaCB0byBjb21lIG9mZiBpdHMgbW90aGVyIGZpbGFtZW50XG4gIGFjdGluQmVuZFN0aWZmbmVzczogNC4wLCAvLyBob3cgZmFzdCBhbiBhY3RpbidzIGRpcmVjdG9yIHR1cm5zIHRvd2FyZCBpdHMgbmVpZ2hib3VycycgKENvc3NlcmF0IGJlbmRpbmcpOyAwID0gZmxvcHB5XG4gIGFjdGluQ29zc2VyYXRJdGVyYXRpb25zOiA4LCAvLyBDb3NzZXJhdCBwYXNzZXMgcGVyIHNpbXVsYXRpb24gc3RlcDsgbW9yZSA9IHN0aWZmZXIsIHN0cmFpZ2h0ZW5zIGxvbmcgZmlsYW1lbnRzIGZhc3RlclxuICBzdGVyaWNTZWxmTmVpZ2hib3JzOiA2LCAvLyBmaWxhbWVudCBuZWlnaGJvdXJzIG9uIGVhY2ggc2lkZSB0aGF0IGRvbid0IHJlcGVsIGFuIGFjdGluIChtYXggMTIpOyB0aGUgcmVzdCBsZW5ndGggc3BhY2VzIHRoZW1cbiAgbWVtYnJhbmVGbG93OiAwLjUsIC8vIGhvdyBmYXN0IG1lbWJyYW5lIHNsaWRlcyB0b3dhcmQgc3RyZXRjaGVkIHJlZ2lvbnMgKHRhbmdlbnRpYWwgc3BhY2luZyBlcXVhbGl6YXRpb24pXG4gIG1lbWJyYW5lRmxvd0l0ZXJhdGlvbnM6IDgsIC8vIHRhbmdlbnRpYWwgZmxvdyBwYXNzZXMgcGVyIHNpbXVsYXRpb24gc3RlcFxuICBtZW1icmFuZVNtb290aGluZzogMC4wMiwgLy8gcHVsbCB0b3dhcmQgdGhlIG5laWdoYm91cnMnIG1pZHBvaW50IHBlciBzdGVwOyByZWxheGVzIGlkbGUgcHJvdHJ1c2lvbnMgYW5kIGN1c3BzXG4gIHBvbHltZXJpemF0aW9uUGF0Y2hTaXplOiAwLjAyLCAvLyBmcmFjdGlvbiBvZiB0aGUgbWVtYnJhbmUgdGhhdCBwb2x5bWVyaXplcyBpbiBNb3ZlIEVhc3QgbW9kZVxuICBwb2x5bWVyaXphdGlvbkZpZWxkRGVjYXk6IDAuOTUsIC8vIHBlci1zdGVwIGRlY2F5IG9mIHRoZSBwb2x5bWVyaXphdGlvbiBmaWVsZDsgbG93ZXIgPSBtb3JlIGxvY2FsID0gdGhpbm5lciBwcm90cnVzaW9uc1xuICBzcHJvdXRDb3VudDogNiwgLy8gbWF4IG51bWJlciBvZiBzaG9ydC1saXZlZCBwb2x5bWVyaXphdGlvbiBzaXRlcyBhdCBvbmNlXG4gIHNwcm91dFdpZHRoOiAxLCAvLyBtZW1icmFuZSBub2RlcyBjb3ZlcmVkIGJ5IG9uZSBzaXRlXG4gIHNwcm91dEZyb250QmlhczogMC43NSwgLy8gZnJhY3Rpb24gb2Ygc2l0ZXMgcGxhY2VkIG5lYXIgdGhlIGZyb250LCB0aGUgcmVzdCBhbnl3aGVyZSBpbiB0aGUgZnJvbnQgMzAlXG4gIHNwcm91dE9uU3RlcHM6IDYwMDAsIC8vIGF2ZXJhZ2Ugc2ltdWxhdGlvbiBzdGVwcyBhIHNpdGUgc3RheXMgb25cbiAgc3Byb3V0T2ZmU3RlcHM6IDE1MDAsIC8vIGF2ZXJhZ2Ugc2ltdWxhdGlvbiBzdGVwcyBhIHNpdGUgc3RheXMgb2ZmXG4gIG15b3NpblN0cmVuZ3RoOiAwLCAvLyBvcHQtaW4gdW50aWwgbWF0Y2hlZCBjb21wYXJpc29ucyBlc3RhYmxpc2ggYSBiZW5lZml0XG4gIG15b3NpblNwZWVkOiAwLjAyLFxuICBtZW1icmFuZUNvdXBsaW5nOiAwLFxuICBzdWJzdHJhdGVEcmFnOiA0LFxuICBjb3J0ZXhQb2x5bWVyaXphdGlvbjogMCwgLy8gZGlzdGluY3Qgb3B0aW9uYWwgaHlwb3RoZXNpczogYSBwb3N0ZXJpb3IgYWN0aW4gc3Vic3RyYXRlXG4gIG1vbm9tZXJPcGFjaXR5OiAwLjIsIC8vIHZpc3VhbCBvbmx5OiBrZWVwIHRoZSBleHBsaWNpdCBmaWxhbWVudHMgbGVnaWJsZVxuICBnQWN0aW5GaWVsZDogMSwgLy8gZmluaXRlIHdlbGwtbWl4ZWQgcG9vbCBwbHVzIGV4cGxpY2l0LWZpbGFtZW50IGNvbnRhaW5tZW50XG4gIGFyZWFDb25zZXJ2YXRpb246IDEsIC8vIGltcG9zZWQgYXJlYSwgYSAyLUQgdm9sdW1lIHN1cnJvZ2F0ZSwgbm90IG1lYXN1cmVkIHByZXNzdXJlXG4gIGFkYXB0aXZlRnJhbWVzOiAxLFxuICBjdWVYOiAwLFxuICBjdWVZOiAwLFxuICBjdWVFbmFibGVkOiAwLFxuICBwb2xhcml0eU1vZGU6IDAsXG4gIHBvbGFyaXR5VHVyblJhdGU6IDAuMDIsXG4gIHJlYXJUdXJub3ZlcjogMCxcbiAgdHVybm92ZXJBZ2U6IDUwMCxcbiAgdGV0aGVyVHVybm92ZXI6IDAsXG4gIHRldGhlck9uUmF0ZTogMC4wMixcbiAgdGV0aGVyT2ZmUmF0ZTogMC4wMDIsXG4gIHRldGhlclJlY292ZXJ5U3RlcHM6IDQwLFxuICBtb3RvclJlYXJCaWFzOiAwLFxuICBmcm9udEFsaWdubWVudDogMCxcbiAgdGV0aGVyTG9hZE9mZjogMC4wMDIsXG4gIGNvbG91ckFnZTogMCxcbn07XG5cbi8vIG51bWVyaWMgdW5pZm9ybXMgY2FuIGJlIG92ZXJyaWRkZW4gZnJvbSB0aGUgVVJMLCBlLmcuID9iaW5kUHJvYj0wLjA1JmVxdWlsaWJyaXVtTGluZURpc3RhbmNlPTI7ID9ydW49bmFtZSBsYWJlbHMgdGhlIHRlbGVtZXRyeVxuY29uc3QgdXJsUGFyYW1zID0gbmV3IFVSTFNlYXJjaFBhcmFtcyh3aW5kb3cubG9jYXRpb24uc2VhcmNoKTtcbmNvbnN0IHNob3djYXNlID0gdXJsUGFyYW1zLnNpemUgPT09IDAgfHwgdXJsUGFyYW1zLmdldChcImRlbW9cIikgPT09IFwiMVwiO1xuaWYgKHNob3djYXNlKVxuICBPYmplY3QuYXNzaWduKHVuaWZvcm1zLCB7XG4gICAgbWVtYnJhbmVSZXN0TGVuZ3RoOiAxIC8gMyxcbiAgICBteW9zaW5TdHJlbmd0aDogMC4wNSxcbiAgICBtZW1icmFuZUNvdXBsaW5nOiAwLjA1LFxuICAgIGdBY3RpbkZpZWxkOiAxLFxuICAgIGFyZWFDb25zZXJ2YXRpb246IDEsXG4gICAgcG9sYXJpdHlNb2RlOiAxLFxuICAgIHJlYXJUdXJub3ZlcjogMC4wMSxcbiAgICB0ZXRoZXJUdXJub3ZlcjogMSxcbiAgICBtb3RvclJlYXJCaWFzOiAxLFxuICAgIGZyb250QWxpZ25tZW50OiAwLjgsXG4gICAgY29sb3VyQWdlOiAxLFxuICB9KTtcbmNvbnN0IHNlZWQgPSBOdW1iZXIodXJsUGFyYW1zLmdldChcInNlZWRcIikgPz8gNDIpID4+PiAwO1xuY29uc3QgaW5pdGlhbFJhbmRvbSA9IHNlZWRlZFJhbmRvbShzZWVkKTtcbmZvciAoY29uc3QgW2tleSwgdmFsdWVdIG9mIHVybFBhcmFtcykge1xuICBpZiAoa2V5IGluIHVuaWZvcm1zICYmIE51bWJlci5pc0Zpbml0ZShOdW1iZXIodmFsdWUpKSkge1xuICAgICh1bmlmb3JtcyBhcyBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+KVtrZXldID0gTnVtYmVyKHZhbHVlKTtcbiAgfVxufVxuZm9yIChjb25zdCBbbmFtZSwgbWF4aW11bV0gb2YgT2JqZWN0LmVudHJpZXMoe1xuICBteW9zaW5TdHJlbmd0aDogMC4yLFxuICBteW9zaW5TcGVlZDogMC4xLFxuICBtZW1icmFuZUNvdXBsaW5nOiAwLjIsXG4gIHN1YnN0cmF0ZURyYWc6IDIwLFxuICBjb3J0ZXhQb2x5bWVyaXphdGlvbjogMC4xLFxuICBtb25vbWVyT3BhY2l0eTogMSxcbiAgZ0FjdGluRmllbGQ6IDEsXG4gIGFyZWFDb25zZXJ2YXRpb246IDEsXG4gIHBvbGFyaXR5TW9kZTogMSxcbiAgcG9sYXJpdHlUdXJuUmF0ZTogMC4yLFxuICByZWFyVHVybm92ZXI6IDAuMixcbiAgdGV0aGVyVHVybm92ZXI6IDEsXG4gIHRldGhlck9uUmF0ZTogMSxcbiAgdGV0aGVyT2ZmUmF0ZTogMC4yLFxuICBtb3RvclJlYXJCaWFzOiAxLFxuICBmcm9udEFsaWdubWVudDogMSxcbiAgdGV0aGVyTG9hZE9mZjogMC4xLFxuICBjb2xvdXJBZ2U6IDEsXG59KSkge1xuICBjb25zdCB2YWx1ZXMgPSB1bmlmb3JtcyBhcyBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+O1xuICB2YWx1ZXNbbmFtZV0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbihtYXhpbXVtLCB2YWx1ZXNbbmFtZV0pKTtcbn1cblxuY29uc3QgREVCVUdNT0RFID0gZmFsc2U7XG5jb25zdCBkZWJ1Z1NpemUgPSAyMDA7XG5jb25zdCBXT1JLR1JPVVBfU0laRSA9IDI1NjtcblxuYXN5bmMgZnVuY3Rpb24gaW5kZXgoKSB7XG4gIGNvbnN0IGlzTW9iaWxlRGV2aWNlID0gL0FuZHJvaWR8aVBob25lfGlQYWR8aVBvZHxPcGVyYSBNaW5pfElFTW9iaWxlfFdQRGVza3RvcC9pLnRlc3QobmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gIGlmIChpc01vYmlsZURldmljZSkge1xuICAgIHVuaWZvcm1zLmNvbXB1dGVTdGVwc1BlckZyYW1lID0gMTtcbiAgfVxuXG4gIC8vIHNldHVwIGFuZCBjb25maWd1cmUgV2ViR1BVXG4gIGNvbnN0IGRldmljZSA9IGF3YWl0IHJlcXVlc3REZXZpY2UoKTtcbiAgLy8gR2V0IHRoZSBleGlzdGluZyBjYW52YXMgZnJvbSB0aGUgRE9NIGluc3RlYWQgb2YgY3JlYXRpbmcgYSBuZXcgb25lXG4gIGNvbnN0IGNhbnZhcyA9IGNvbmZpZ3VyZUNhbnZhcyhkZXZpY2UsIFwibWFpbi1jYW52YXNcIiwge1xuICAgIHdpZHRoOiBNYXRoLnJvdW5kKE1hdGgubWF4KHNob3djYXNlID8gMTI4MCA6IDAsIHdpbmRvdy5pbm5lcldpZHRoKSAqIHVuaWZvcm1zLnNpbXVsYXRpb25TY2FsZSksXG4gICAgaGVpZ2h0OiBNYXRoLnJvdW5kKE1hdGgubWF4KHNob3djYXNlID8gOTYwIDogMCwgd2luZG93LmlubmVySGVpZ2h0KSAqIHVuaWZvcm1zLnNpbXVsYXRpb25TY2FsZSksXG4gIH0pO1xuXG4gIGxldCB0aW1lID0gMDtcbiAgbGV0IHBhdXNlZCA9IHVybFBhcmFtcy5oYXMoXCJwYXVzZWRcIik7XG4gIGxldCBtYW51YWxBZHZhbmNlUGVuZGluZyA9IGZhbHNlO1xuICBsZXQgY29udHJvbHNEaXJ0eSA9IGZhbHNlO1xuICBsZXQgY3VlVmVyc2lvbiA9IDA7XG4gIGNvbnN0IGZyYW1lQnVkZ2V0ID0gbmV3IEZyYW1lQnVkZ2V0KCk7XG4gIGNvbnN0IGxpdmVQZXJmb3JtYW5jZSA9IG5ldyBMaXZlUGVyZm9ybWFuY2UoKTtcbiAgY29uc3QgcnVudGltZUVycm9yczogc3RyaW5nW10gPSBbXTtcbiAgZnVuY3Rpb24gc2V0UGF1c2VkKHZhbHVlOiBib29sZWFuKSB7XG4gICAgcGF1c2VkID0gdmFsdWU7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJwYXVzZS1kZW1vXCIpIS50ZXh0Q29udGVudCA9IHBhdXNlZCA/IFwiUmVzdW1lXCIgOiBcIlBhdXNlXCI7XG4gICAgaWYgKCF2YWx1ZSkgbGl2ZVBlcmZvcm1hbmNlLmNsZWFyRnJhbWVzKCk7XG4gIH1cbiAgZnVuY3Rpb24gc3RvcFNpbXVsYXRpb24oZXJyb3I6IHVua25vd24pIHtcbiAgICBjb25zdCB0ZXh0ID0gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yLm1lc3NhZ2UgOiBTdHJpbmcoZXJyb3IpO1xuICAgIGlmICghcnVudGltZUVycm9ycy5pbmNsdWRlcyh0ZXh0KSkgcnVudGltZUVycm9ycy5wdXNoKHRleHQpO1xuICAgIHNldFBhdXNlZCh0cnVlKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcIm1lY2hhbmljYWwtc3RhdHVzXCIpIS50ZXh0Q29udGVudCA9IGBTdG9wcGVkOiAke3RleHR9YDtcbiAgICBjb25zdCBub3RpY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImRlbW8tbm90aWNlXCIpITtcbiAgICBub3RpY2UuaGlkZGVuID0gZmFsc2U7XG4gICAgbm90aWNlLnRleHRDb250ZW50ID0gYFNpbXVsYXRpb24gcGF1c2VkOiAke3RleHR9YDtcbiAgfVxuICBjb25zdCBncHVFcnJvcnM6IHN0cmluZ1tdID0gW107XG4gIGRldmljZS5hZGRFdmVudExpc3RlbmVyKFwidW5jYXB0dXJlZGVycm9yXCIsIChldmVudCkgPT4ge1xuICAgIGdwdUVycm9ycy5wdXNoKGV2ZW50LmVycm9yLm1lc3NhZ2UpO1xuICAgIHN0b3BTaW11bGF0aW9uKGBHUFUgZXJyb3I6ICR7ZXZlbnQuZXJyb3IubWVzc2FnZX1gKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcIm1lY2hhbmljYWwtc3RhdHVzXCIpIS50ZXh0Q29udGVudCA9IGBHUFUgZXJyb3I6ICR7ZXZlbnQuZXJyb3IubWVzc2FnZX1gO1xuICB9KTtcbiAgZGV2aWNlLmxvc3QudGhlbigoaW5mbykgPT4gZ3B1RXJyb3JzLnB1c2goYERldmljZSBsb3N0OiAke2luZm8ubWVzc2FnZX1gKSk7XG5cbiAgY29uc3QgR1JPVVBfSU5ERVggPSAwO1xuICBjb25zdCBCSU5ESU5HU19CVUZGRVIgPSB7IENBTlZBUzogMCwgQ09OVFJPTFM6IDEsIElOVEVSQUNUSU9OUzogMiB9O1xuICBjb25zdCBCSU5ESU5HU19URVhUVVJFID0ge1xuICAgIElOREVYOiAzLFxuICAgIFNURVJJQ19QT1RFTlRJQUw6IDQsXG4gICAgUEFSQU1FVEVSX0ZJRUxEUzogNSxcbiAgfTtcblxuICBjb25zdCBCSU5ESU5HU19BR0VOVFMgPSB7XG4gICAgUkFORE9NOiA2LFxuICAgIE1FTUJSQU5FOiA3LFxuICAgIEFDVElOOiA4LFxuICAgIENPTk5FQ1RJT05fTE9DS1M6IDksXG4gICAgVEVMRU1FVFJZOiAxMixcbiAgICBNRUNIQU5JQ0FMX1NOQVBTSE9UOiAxMyxcbiAgICBNRUNIQU5JQ0FMX0xJTktTOiAxNCxcbiAgICBNRUNIQU5JQ0FMX0ZPUkNFUzogMTUsXG4gIH07XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIFNldCB1cCBtZW1vcnkgcmVzb3VyY2VzXG4gIHZhciBhY3R1YWxXaWR0aCA9IGNhbnZhcy5zaXplLndpZHRoO1xuICB2YXIgYWN0dWFsSGVpZ2h0ID0gY2FudmFzLnNpemUuaGVpZ2h0O1xuICBpZiAoREVCVUdNT0RFKSB7XG4gICAgYWN0dWFsV2lkdGggPSBkZWJ1Z1NpemU7XG4gICAgYWN0dWFsSGVpZ2h0ID0gZGVidWdTaXplO1xuICB9XG5cbiAgY29uc3QgdGV4dHVyZXMgPSBzZXR1cFRleHR1cmVzKFxuICAgIGRldmljZSxcbiAgICBPYmplY3QudmFsdWVzKEJJTkRJTkdTX1RFWFRVUkUpLFxuICAgIHt9LFxuICAgIHtcbiAgICAgIGRlcHRoT3JBcnJheUxheWVyczoge1xuICAgICAgICBbQklORElOR1NfVEVYVFVSRS5TVEVSSUNfUE9URU5USUFMXTogMyxcbiAgICAgICAgW0JJTkRJTkdTX1RFWFRVUkUuUEFSQU1FVEVSX0ZJRUxEU106IDYsXG4gICAgICAgIFtCSU5ESU5HU19URVhUVVJFLklOREVYXTogNCxcbiAgICAgIH0sXG4gICAgICB3aWR0aDogYWN0dWFsV2lkdGgsXG4gICAgICBoZWlnaHQ6IGFjdHVhbEhlaWdodCxcbiAgICB9LFxuICAgIHtcbiAgICAgIFtCSU5ESU5HU19URVhUVVJFLlNURVJJQ19QT1RFTlRJQUxdOiBcInIzMmZsb2F0XCIsXG4gICAgICBbQklORElOR1NfVEVYVFVSRS5QQVJBTUVURVJfRklFTERTXTogXCJyMzJmbG9hdFwiLFxuICAgICAgW0JJTkRJTkdTX1RFWFRVUkUuSU5ERVhdOiBcInIzMnVpbnRcIixcbiAgICB9XG4gICk7XG5cbiAgY29uc3QgVEVYVFVSRV9XT1JLR1JPVVBfQ09VTlQ6IFtudW1iZXIsIG51bWJlcl0gPSBbXG4gICAgTWF0aC5jZWlsKHRleHR1cmVzLnNpemUud2lkdGggLyBNYXRoLnNxcnQoV09SS0dST1VQX1NJWkUpKSxcbiAgICBNYXRoLmNlaWwodGV4dHVyZXMuc2l6ZS5oZWlnaHQgLyBNYXRoLnNxcnQoV09SS0dST1VQX1NJWkUpKSxcbiAgXTtcblxuICBjb25zdCBCVUZGRVJfV09SS0dST1VQX0NPVU5UID0ge1xuICAgIEFDVElOOiBNYXRoLmNlaWwodW5pZm9ybXMuYWN0aW5Db3VudCAvIFdPUktHUk9VUF9TSVpFKSxcbiAgICBNRU1CUkFORTogTWF0aC5jZWlsKHVuaWZvcm1zLm1lbWJyYW5lQ291bnQgLyBXT1JLR1JPVVBfU0laRSksXG4gIH07XG4gIGNvbnN0IE1BWF9CVUZGRVJfV09SS0dST1VQX0NPVU5UID0gTWF0aC5tYXgoLi4uT2JqZWN0LnZhbHVlcyhCVUZGRVJfV09SS0dST1VQX0NPVU5UKSk7XG5cbiAgLy8gc2V0dXAgaW50ZXJhY3Rpb25zXG4gIGNvbnN0IGludGVyYWN0aW9ucyA9IHNldHVwSW50ZXJhY3Rpb25zKGRldmljZSwgY2FudmFzLmNvbnRleHQuY2FudmFzLCB0ZXh0dXJlcy5zaXplKTtcbiAgY29uc3QgY2FudmFzX2J1ZmZlcnMgPSB7XG4gICAgW0JJTkRJTkdTX0JVRkZFUi5DQU5WQVNdOiB0ZXh0dXJlcy5jYW52YXMuYnVmZmVyLFxuICAgIFtCSU5ESU5HU19CVUZGRVIuQ09OVFJPTFNdOiBpbnRlcmFjdGlvbnMuY29udHJvbHMuYnVmZmVyLFxuICAgIFtCSU5ESU5HU19CVUZGRVIuSU5URVJBQ1RJT05TXTogaW50ZXJhY3Rpb25zLmludGVyYWN0aW9ucy5idWZmZXIsXG4gIH07XG5cbiAgLy8gRnVuY3Rpb24gdG8gd3JpdGUgdGhlIHVuaWZvcm1zIG9iamVjdCBpbnRvIHRoZSBBcnJheUJ1ZmZlciBhY2NvcmRpbmcgdG8gV0dTTCBzdHJ1Y3QgbGF5b3V0XG4gIGNvbnN0IGNvbnRyb2xzRGF0YVZpZXcgPSBuZXcgRGF0YVZpZXcoaW50ZXJhY3Rpb25zLmNvbnRyb2xzLmRhdGEpO1xuICBjb25zdCBjYW52YXNWaWV3ID0gbmV3IERhdGFWaWV3KHRleHR1cmVzLmNhbnZhcy5kYXRhLmJ1ZmZlcik7XG5cbiAgY29uc3Qgd3JpdGVVbmlmb3JtcyA9ICgpID0+IHtcbiAgICAvLyBXcml0ZSBjYW52YXMgc2l6ZVxuICAgIGNhbnZhc1ZpZXcuc2V0SW50MzIoMCwgYWN0dWFsV2lkdGgsIHRydWUpO1xuICAgIGNhbnZhc1ZpZXcuc2V0SW50MzIoNCwgYWN0dWFsSGVpZ2h0LCB0cnVlKTtcblxuICAgIC8vIENhbnZhcy5rZXkgaXMgdmVjMjx1MzI+LCBhbGlnbmVkIHRvIGJ5dGUgMTYuIFVJIGNoYW5nZXMgZG8gbm90IHJlc2VlZC5cbiAgICBjYW52YXNWaWV3LnNldFVpbnQzMigxNiwgc2VlZCwgdHJ1ZSk7XG4gICAgY2FudmFzVmlldy5zZXRVaW50MzIoMjAsIHNlZWQgXiAweDllMzc3OWI5LCB0cnVlKTtcblxuICAgIC8vIFdyaXRlIGNvbnRyb2xzIHdpdGggYWRqdXN0ZWQgb2Zmc2V0czpcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldFVpbnQzMigwLCB1bmlmb3Jtcy5tZW1icmFuZUNvdW50LCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldFVpbnQzMig0LCB1bmlmb3Jtcy5hY3RpbkNvdW50LCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoOCwgdW5pZm9ybXMuc3RpZmZuZXNzLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMTIsIHVuaWZvcm1zLmZvb2ROZWFyYnlUaHJlc2hvbGQsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigxNiwgdW5pZm9ybXMuZGlzY29ubmVjdGlvblByb2JhYmlsaXR5LCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMjAsIHVuaWZvcm1zLnBvbHltZXJSZXB1bHNpb24sIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0SW50MzIoMjQsIHVuaWZvcm1zLnN0ZXJpY1NhbXBsaW5nUmFuZ2UsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0SW50MzIoMjgsIHVuaWZvcm1zLmFjdGluQ29oZXNpb25SYW5nZSwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDMyLCB1bmlmb3Jtcy5iaW5kUHJvYiwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRVaW50MzIoMzYsIHVuaWZvcm1zLmJpbmRMZW5ndGhTYXR1cmF0aW9uLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldFVpbnQzMig0OCwgdW5pZm9ybXMuYmluZExlbmd0aEZsb29yLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoNDAsIHVuaWZvcm1zLmFjdGluU3RlcmljRm9yY2UsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMig0NCwgdW5pZm9ybXMuZXF1aWxpYnJpdW1MaW5lRGlzdGFuY2UsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMig1NiwgdW5pZm9ybXMubW9ub21lck1lbWJyYW5lUmVwdWxzaW9uLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldFVpbnQzMig1MiwgdW5pZm9ybXMubW92ZW1lbnRNb2RlLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoNjAsIHVuaWZvcm1zLm1lbWJyYW5lU3RpZmZuZXNzLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoNzIsIHVuaWZvcm1zLnBvbHltZXJpemF0aW9uUGF0Y2hTaXplLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoNzYsIHVuaWZvcm1zLm1lbWJyYW5lUmVzdExlbmd0aCwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDIwOCwgdW5pZm9ybXMubWVtYnJhbmVTbW9vdGhpbmcsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyMTYsIHVuaWZvcm1zLnBvbHltZXJpemF0aW9uRmllbGREZWNheSwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDIyMCwgdW5pZm9ybXMubWVtYnJhbmVGbG93LCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMjI0LCB1bmlmb3Jtcy5sYW1lbGxpcG9kaXVtU3RyZW5ndGgsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyMjgsIHVuaWZvcm1zLmxhbWVsbGlwb2RpdW1XaWR0aCwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDIzMiwgdW5pZm9ybXMubGFtZWxsaXBvZGl1bUZpZWxkRGVjYXksIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyMzYsIHVuaWZvcm1zLmJyYW5jaFByb2JhYmlsaXR5LCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMjQwLCB1bmlmb3Jtcy5kZWJyYW5jaFByb2JhYmlsaXR5LCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMjQ0LCB1bmlmb3Jtcy5hY3RpbkJlbmRTdGlmZm5lc3MsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0VWludDMyKDI0OCwgdW5pZm9ybXMuc3RlcmljU2VsZk5laWdoYm9ycywgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDI1MiwgdW5pZm9ybXMubXlvc2luU3RyZW5ndGgsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyNTYsIHVuaWZvcm1zLm15b3NpblNwZWVkLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMjYwLCB1bmlmb3Jtcy5tZW1icmFuZUNvdXBsaW5nLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMjY0LCB1bmlmb3Jtcy5zdWJzdHJhdGVEcmFnLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldEZsb2F0MzIoMjY4LCB1bmlmb3Jtcy5jb3J0ZXhQb2x5bWVyaXphdGlvbiwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDY0LCB1bmlmb3Jtcy5tb25vbWVyT3BhY2l0eSwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRVaW50MzIoNjgsIHVuaWZvcm1zLmdBY3RpbkZpZWxkID8gMSA6IDAsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyMTIsIHVuaWZvcm1zLmFyZWFDb25zZXJ2YXRpb24sIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyNzIsIHVuaWZvcm1zLmN1ZVgsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyNzYsIHVuaWZvcm1zLmN1ZVksIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0VWludDMyKDI4MCwgdW5pZm9ybXMuY3VlRW5hYmxlZCA/IDEgOiAwLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldFVpbnQzMigyODQsIGN1ZVZlcnNpb24sIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0VWludDMyKDI4OCwgdW5pZm9ybXMucG9sYXJpdHlNb2RlID8gMSA6IDAsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyOTIsIHVuaWZvcm1zLnBvbGFyaXR5VHVyblJhdGUsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigyOTYsIHVuaWZvcm1zLnJlYXJUdXJub3ZlciwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDMwMCwgTWF0aC5tYXgoMSwgdW5pZm9ybXMudHVybm92ZXJBZ2UpLCB0cnVlKTtcbiAgICBjb250cm9sc0RhdGFWaWV3LnNldFVpbnQzMigzMDQsIHVuaWZvcm1zLnRldGhlclR1cm5vdmVyID8gMSA6IDAsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigzMDgsIHVuaWZvcm1zLnRldGhlck9uUmF0ZSwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDMxMiwgdW5pZm9ybXMudGV0aGVyT2ZmUmF0ZSwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRVaW50MzIoMzE2LCBNYXRoLm1heCgwLCB1bmlmb3Jtcy50ZXRoZXJSZWNvdmVyeVN0ZXBzKSwgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDMyMCwgdW5pZm9ybXMubW90b3JSZWFyQmlhcywgdHJ1ZSk7XG4gICAgY29udHJvbHNEYXRhVmlldy5zZXRGbG9hdDMyKDMyNCwgdW5pZm9ybXMuZnJvbnRBbGlnbm1lbnQsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0RmxvYXQzMigzMjgsIHVuaWZvcm1zLnRldGhlckxvYWRPZmYsIHRydWUpO1xuICAgIGNvbnRyb2xzRGF0YVZpZXcuc2V0VWludDMyKDMzMiwgdW5pZm9ybXMuY29sb3VyQWdlID8gMSA6IDAsIHRydWUpO1xuXG4gICAgZGV2aWNlLnF1ZXVlLndyaXRlQnVmZmVyKGludGVyYWN0aW9ucy5jb250cm9scy5idWZmZXIsIDAsIGludGVyYWN0aW9ucy5jb250cm9scy5kYXRhKTtcbiAgICBkZXZpY2UucXVldWUud3JpdGVCdWZmZXIodGV4dHVyZXMuY2FudmFzLmJ1ZmZlciwgMCwgdGV4dHVyZXMuY2FudmFzLmRhdGEpO1xuICB9O1xuXG4gIHdyaXRlVW5pZm9ybXMoKTtcblxuICAvLyBzZXR1cCBhZ2VudHNcbiAgY29uc3QgcmFuZG9tQnVmZmVyU2l6ZSA9IE1hdGgubWF4KHRleHR1cmVzLnNpemUud2lkdGggKiB0ZXh0dXJlcy5zaXplLmhlaWdodCwgdW5pZm9ybXMuYWN0aW5Db3VudCArIHVuaWZvcm1zLm1lbWJyYW5lQ291bnQgKyAyNTYpO1xuXG4gIC8vIGluaXRpYWxpemUgcmFuZG9tIGJ1ZmZlclxuICBjb25zdCByYW5kb21EYXRhID0gZ2V0UmFuZG9tVmFsdWVzKHJhbmRvbUJ1ZmZlclNpemUsIGluaXRpYWxSYW5kb20pO1xuXG4gIGNvbnN0IG51bUZsb2F0cyA9IDEwOyAvLyBTZWdtZW50IHN0cnVjdCBzaXplIGluIDMyLWJpdCB3b3Jkc1xuXG4gIGNvbnN0IGFnZW50X2J1ZmZlcnMgPSB7XG4gICAgW0JJTkRJTkdTX0FHRU5UUy5NRUNIQU5JQ0FMX1NOQVBTSE9UXTogZGV2aWNlLmNyZWF0ZUJ1ZmZlcih7XG4gICAgICBzaXplOiAzMiAqICh1bmlmb3Jtcy5hY3RpbkNvdW50ICsgdW5pZm9ybXMubWVtYnJhbmVDb3VudCArIDIpLFxuICAgICAgdXNhZ2U6IEdQVUJ1ZmZlclVzYWdlLlNUT1JBR0UgfCBHUFVCdWZmZXJVc2FnZS5DT1BZX1NSQyxcbiAgICB9KSxcbiAgICBbQklORElOR1NfQUdFTlRTLk1FQ0hBTklDQUxfTElOS1NdOiBkZXZpY2UuY3JlYXRlQnVmZmVyKHtcbiAgICAgIHNpemU6IDMyICogKDI1NiArIHVuaWZvcm1zLm1lbWJyYW5lQ291bnQpLFxuICAgICAgdXNhZ2U6IEdQVUJ1ZmZlclVzYWdlLlNUT1JBR0UgfCBHUFVCdWZmZXJVc2FnZS5DT1BZX1NSQyB8IEdQVUJ1ZmZlclVzYWdlLkNPUFlfRFNULFxuICAgIH0pLFxuICAgIFtCSU5ESU5HU19BR0VOVFMuTUVDSEFOSUNBTF9GT1JDRVNdOiBkZXZpY2UuY3JlYXRlQnVmZmVyKHtcbiAgICAgIC8vIFByZWZpeDogcGh5c2ljYWwgZm9yY2UgYWNjdW11bGF0b3JzLiBUYWlsOiBjb25zZXJ2YXRpdmUgbWVtYnJhbmUtZWRnZVxuICAgICAgLy8gcm93IHNob3J0bGlzdHM7IGV4YWN0IHRlc3RzIGZhbGwgYmFjayB0byBhbGwgZWRnZXMgb24gb3ZlcmZsb3cuXG4gICAgICBzaXplOiA4ICogKHVuaWZvcm1zLmFjdGluQ291bnQgKyB1bmlmb3Jtcy5tZW1icmFuZUNvdW50ICsgTWF0aC5jZWlsKGFjdHVhbEhlaWdodCAvIDQpICogMjU3KSxcbiAgICAgIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5TVE9SQUdFIHwgR1BVQnVmZmVyVXNhZ2UuQ09QWV9TUkMsXG4gICAgfSksXG4gICAgW0JJTkRJTkdTX0FHRU5UUy5SQU5ET01dOiBkZXZpY2UuY3JlYXRlQnVmZmVyKHtcbiAgICAgIGxhYmVsOiBcIlJhbmRvbSBCdWZmZXJcIixcbiAgICAgIHNpemU6IHJhbmRvbURhdGEuYnl0ZUxlbmd0aCxcbiAgICAgIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5TVE9SQUdFIHwgR1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1QsXG4gICAgfSksXG4gICAgW0JJTkRJTkdTX0FHRU5UUy5BQ1RJTl06IGRldmljZS5jcmVhdGVCdWZmZXIoe1xuICAgICAgc2l6ZTogc2l6ZTMyICogbnVtRmxvYXRzICogdW5pZm9ybXMuYWN0aW5Db3VudCxcbiAgICAgIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5TVE9SQUdFIHwgR1BVQnVmZmVyVXNhZ2UuQ09QWV9TUkMgfCBHUFVCdWZmZXJVc2FnZS5DT1BZX0RTVCxcbiAgICB9KSxcbiAgICBbQklORElOR1NfQUdFTlRTLk1FTUJSQU5FXTogZGV2aWNlLmNyZWF0ZUJ1ZmZlcih7XG4gICAgICBzaXplOiBzaXplMzIgKiBudW1GbG9hdHMgKiB1bmlmb3Jtcy5tZW1icmFuZUNvdW50LFxuICAgICAgdXNhZ2U6IEdQVUJ1ZmZlclVzYWdlLlNUT1JBR0UgfCBHUFVCdWZmZXJVc2FnZS5DT1BZX1NSQyB8IEdQVUJ1ZmZlclVzYWdlLkNPUFlfRFNULFxuICAgIH0pLFxuICAgIFtCSU5ESU5HU19BR0VOVFMuQ09OTkVDVElPTl9MT0NLU106IGRldmljZS5jcmVhdGVCdWZmZXIoe1xuICAgICAgbGFiZWw6IFwiQWN0aW4gQ29ubmVjdGlvbiBMb2NrcyBCdWZmZXJcIixcbiAgICAgIHNpemU6IHNpemUzMiAqIHVuaWZvcm1zLmFjdGluQ291bnQsXG4gICAgICB1c2FnZTogR1BVQnVmZmVyVXNhZ2UuU1RPUkFHRSxcbiAgICB9KSxcbiAgfSBhcyBSZWNvcmQ8bnVtYmVyLCBHUFVCdWZmZXI+O1xuXG4gIGNvbnN0IHRlbGVtZXRyeSA9IG5ldyBBY3RpblRlbGVtZXRyeShcbiAgICBkZXZpY2UsXG4gICAgYWdlbnRfYnVmZmVyc1tCSU5ESU5HU19BR0VOVFMuQUNUSU5dLFxuICAgIHVuaWZvcm1zLmFjdGluQ291bnQsXG4gICAgYWdlbnRfYnVmZmVyc1tCSU5ESU5HU19BR0VOVFMuTUVNQlJBTkVdLFxuICAgIHVuaWZvcm1zLm1lbWJyYW5lQ291bnQsXG4gICAgdW5pZm9ybXMubWVtYnJhbmVSZXN0TGVuZ3RoLFxuICAgIHVybFBhcmFtcy5nZXQoXCJydW5cIikgPz8gXCJkZWZhdWx0XCIsXG4gICAgMzAsXG4gICAgISF1bmlmb3Jtcy5nQWN0aW5GaWVsZFxuICApO1xuICB0ZWxlbWV0cnkub25TYW1wbGUgPSAocykgPT4ge1xuICAgIHJlbmRlck1vZHVsZS5zZXRDZWxsQm91bmRzKHMuY2VsbC5sZWZ0LCBzLmNlbGwucmlnaHQsIHMuY2VsbC50b3AsIHMuY2VsbC5ib3R0b20pO1xuICAgIGlmIChyZWNvdmVyeS5hY3RpdmUgfHwgcy5kaWFnbm9zdGljS2luZCA9PT0gXCJjb250YWN0LXJlY2hlY2tcIikgcmV0dXJuO1xuICAgIGlmICh1bmlmb3Jtcy5nQWN0aW5GaWVsZCAmJiBjbGFzc2lmeUNoZWNrcG9pbnQocywgISF1bmlmb3Jtcy5hcmVhQ29uc2VydmF0aW9uKSA9PT0gXCJjb250YWN0c1wiKSB7XG4gICAgICB2b2lkIHJlY292ZXJ5LnJlcXVlc3Qocyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGludmFsaWQgPVxuICAgICAgKHVuaWZvcm1zLmdBY3RpbkZpZWxkICYmIGNsYXNzaWZ5Q2hlY2twb2ludChzLCAhIXVuaWZvcm1zLmFyZWFDb25zZXJ2YXRpb24pID09PSBcImZhdGFsXCIpIHx8XG4gICAgICBzLmFjdGluQmFsYW5jZUVycm9yIHx8XG4gICAgICBzLmJyb2tlbkxpbmtzIHx8XG4gICAgICBzLmN5Y2xlcyB8fFxuICAgICAgKHVuaWZvcm1zLmdBY3RpbkZpZWxkICYmIChzLmluc2lkZVBvbHltZXJCZWFkcyAhPT0gcy5pblBvbHltZXIgfHwgcy5jcm9zc2luZ0ZpbGFtZW50Qm9uZHMpKSB8fFxuICAgICAgKHVuaWZvcm1zLmFyZWFDb25zZXJ2YXRpb24gJiYgTWF0aC5hYnMocy5jZWxsLmFyZWEgLSAxKSA+IDAuMDAxKSB8fFxuICAgICAgIU51bWJlci5pc0Zpbml0ZShzLmNlbGwuY2VudHJvaWRYKTtcbiAgICBpZiAoaW52YWxpZClcbiAgICAgIHN0b3BTaW11bGF0aW9uKFxuICAgICAgICBgTnVtZXJpY2FsIGNoZWNrIGZhaWxlZCBhdCBzdGVwICR7cy5zdGVwfTogJHtKU09OLnN0cmluZ2lmeSh7XG4gICAgICAgICAgbWFzczogcy5hY3RpbkJhbGFuY2VFcnJvcixcbiAgICAgICAgICBpbnNpZGVGOiBzLmluc2lkZVBvbHltZXJCZWFkcyxcbiAgICAgICAgICB0b3RhbEY6IHMuaW5Qb2x5bWVyLFxuICAgICAgICAgIGNyb3NzaW5nczogcy5jcm9zc2luZ0ZpbGFtZW50Qm9uZHMsXG4gICAgICAgICAgYnJva2VuTGlua3M6IHMuYnJva2VuTGlua3MsXG4gICAgICAgICAgY3ljbGVzOiBzLmN5Y2xlcyxcbiAgICAgICAgICBhcmVhOiBzLmNlbGwuYXJlYSxcbiAgICAgICAgICBjZW50cm9pZFg6IHMuY2VsbC5jZW50cm9pZFgsXG4gICAgICAgIH0pfTsgcmVzZXQgdG8gcmVwbGF5LmBcbiAgICAgICk7XG4gIH07XG4gIGxldCBjb250YWN0QmFja3VwOiBBcnJheUJ1ZmZlciB8IG51bGwgPSBudWxsO1xuICBhc3luYyBmdW5jdGlvbiByZWFkQWN0aW4oKSB7XG4gICAgY29uc3Qgc291cmNlID0gYWdlbnRfYnVmZmVyc1tCSU5ESU5HU19BR0VOVFMuQUNUSU5dO1xuICAgIGNvbnN0IHN0YWdlID0gZGV2aWNlLmNyZWF0ZUJ1ZmZlcih7IHNpemU6IHNvdXJjZS5zaXplLCB1c2FnZTogR1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1QgfCBHUFVCdWZmZXJVc2FnZS5NQVBfUkVBRCB9KTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZW5jb2RlciA9IGRldmljZS5jcmVhdGVDb21tYW5kRW5jb2RlcigpO1xuICAgICAgZW5jb2Rlci5jb3B5QnVmZmVyVG9CdWZmZXIoc291cmNlLCAwLCBzdGFnZSwgMCwgc291cmNlLnNpemUpO1xuICAgICAgZGV2aWNlLnF1ZXVlLnN1Ym1pdChbZW5jb2Rlci5maW5pc2goKV0pO1xuICAgICAgYXdhaXQgc3RhZ2UubWFwQXN5bmMoR1BVTWFwTW9kZS5SRUFEKTtcbiAgICAgIHJldHVybiBzdGFnZS5nZXRNYXBwZWRSYW5nZSgpLnNsaWNlKDApO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBzdGFnZS5kZXN0cm95KCk7XG4gICAgfVxuICB9XG4gIGNvbnN0IHJlY292ZXJ5ID0gbmV3IENvbnRhY3RSZWNvdmVyeSh7XG4gICAgaW5zcGVjdDogYXN5bmMgKCkgPT4ge1xuICAgICAgYXdhaXQgZGV2aWNlLnF1ZXVlLm9uU3VibWl0dGVkV29ya0RvbmUoKTtcbiAgICAgIGF3YWl0IHRlbGVtZXRyeS51cGRhdGUodGltZSwgZnJhbWVOciwgdW5pZm9ybXMuZXF1aWxpYnJpdW1MaW5lRGlzdGFuY2UsIHRydWUsIHRydWUpO1xuICAgICAgaWYgKGdwdUVycm9ycy5sZW5ndGgpIHRocm93IEVycm9yKGdwdUVycm9ycy5qb2luKFwiXFxuXCIpKTtcbiAgICAgIHJldHVybiB0ZWxlbWV0cnkuaGlzdG9yeS5hdCgtMSkhO1xuICAgIH0sXG4gICAgYmVnaW46IGFzeW5jICgpID0+IHtcbiAgICAgIGNvbnRhY3RCYWNrdXAgPSBhd2FpdCByZWFkQWN0aW4oKTtcbiAgICB9LFxuICAgIHJlcGFpcjogYXN5bmMgKGl0ZXJhdGlvbnMpID0+IHtcbiAgICAgIHJ1bkNvbnRhY3RSZXBhaXIoZGV2aWNlLCBzaW1QaXBlbGluZXMsIGJpbmRHcm91cFNpbXVsYXRlLCBCVUZGRVJfV09SS0dST1VQX0NPVU5ULCBjYW52YXMuY2FudmFzLmhlaWdodCwgaXRlcmF0aW9ucyk7XG4gICAgICBjb25zdCBjdXJyZW50ID0gYXdhaXQgcmVhZEFjdGluKCksXG4gICAgICAgIGJlZm9yZSA9IG5ldyBGbG9hdDMyQXJyYXkoY29udGFjdEJhY2t1cCEpLFxuICAgICAgICBhZnRlciA9IG5ldyBGbG9hdDMyQXJyYXkoY3VycmVudCk7XG4gICAgICBjb25zdCBidSA9IG5ldyBVaW50MzJBcnJheShjb250YWN0QmFja3VwISksXG4gICAgICAgIGF1ID0gbmV3IFVpbnQzMkFycmF5KGN1cnJlbnQpO1xuICAgICAgbGV0IG1heGltdW0gPSAwO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhZnRlci5sZW5ndGg7IGkgKz0gMTApIHtcbiAgICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCAxMDsgaisrKSBpZiAoaiAhPT0gMiAmJiBqICE9PSAzICYmIGJ1W2kgKyBqXSAhPT0gYXVbaSArIGpdKSB0aHJvdyBFcnJvcihcIkNvbnRhY3QgcmVwYWlyIGNoYW5nZWQgYWN0aW4gbWV0YWRhdGFcIik7XG4gICAgICAgIGNvbnN0IGRpc3BsYWNlbWVudCA9IE1hdGguaHlwb3QoYWZ0ZXJbaSArIDJdIC0gYmVmb3JlW2kgKyAyXSwgYWZ0ZXJbaSArIDNdIC0gYmVmb3JlW2kgKyAzXSk7XG4gICAgICAgIGlmICghTnVtYmVyLmlzRmluaXRlKGRpc3BsYWNlbWVudCkpIHRocm93IEVycm9yKFwiTm9uLWZpbml0ZSBjb250YWN0IGNvcnJlY3Rpb25cIik7XG4gICAgICAgIG1heGltdW0gPSBNYXRoLm1heChtYXhpbXVtLCBkaXNwbGFjZW1lbnQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIG1heGltdW07XG4gICAgfSxcbiAgICByb2xsYmFjazogYXN5bmMgKCkgPT4ge1xuICAgICAgaWYgKGNvbnRhY3RCYWNrdXApIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5BQ1RJTl0sIDAsIGNvbnRhY3RCYWNrdXApO1xuICAgICAgYXdhaXQgZGV2aWNlLnF1ZXVlLm9uU3VibWl0dGVkV29ya0RvbmUoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2U6ICgpID0+IHtcbiAgICAgIGNvbnRhY3RCYWNrdXAgPSBudWxsO1xuICAgIH0sXG4gICAgZml4ZWRBcmVhOiAoKSA9PiAhIXVuaWZvcm1zLmFyZWFDb25zZXJ2YXRpb24sXG4gICAgbWF4RGlzcGxhY2VtZW50OiAoKSA9PiA4LFxuICAgIG5vdzogKCkgPT4gcGVyZm9ybWFuY2Uubm93KCksXG4gICAgbm90aWNlOiAobWVzc2FnZSkgPT4ge1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJtZWNoYW5pY2FsLXN0YXR1c1wiKSEudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIH0sXG4gICAgZmFpbDogc3RvcFNpbXVsYXRpb24sXG4gIH0pO1xuICBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5URUxFTUVUUlldID0gdGVsZW1ldHJ5LmNvdW50ZXJCdWZmZXI7XG5cbiAgZGV2aWNlLnF1ZXVlLndyaXRlQnVmZmVyKGFnZW50X2J1ZmZlcnNbQklORElOR1NfQUdFTlRTLlJBTkRPTV0sIC8qb2Zmc2V0PSovIDAsIC8qZGF0YT0qLyByYW5kb21EYXRhKTtcblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gT3ZlcmFsbCBtZW1vcnkgbGF5b3V0XG4gIGNvbnN0IHZpc2liaWxpdHkgPSBHUFVTaGFkZXJTdGFnZS5DT01QVVRFIHwgR1BVU2hhZGVyU3RhZ2UuRlJBR01FTlQ7XG5cbiAgLy8gVGhpcyBsYXlvdXQgaXMgZm9yIHNoYXJlZCByZXNvdXJjZXMgYmV0d2VlbiBzaW11bGF0aW9uIGFuZCByZW5kZXJpbmdcbiAgY29uc3Qgc2hhcmVkTGF5b3V0RW50cmllcyA9IFtcbiAgICAuLi5PYmplY3QudmFsdWVzKEJJTkRJTkdTX0JVRkZFUikubWFwKChiaW5kaW5nKSA9PiAoe1xuICAgICAgYmluZGluZzogYmluZGluZyxcbiAgICAgIHZpc2liaWxpdHk6IEdQVVNoYWRlclN0YWdlLkNPTVBVVEUgfCBHUFVTaGFkZXJTdGFnZS5GUkFHTUVOVCxcbiAgICAgIGJ1ZmZlcjogeyB0eXBlOiBcInVuaWZvcm1cIiBhcyBHUFVCdWZmZXJCaW5kaW5nVHlwZSB9LFxuICAgIH0pKSxcbiAgICAuLi5PYmplY3QudmFsdWVzKEJJTkRJTkdTX1RFWFRVUkUpLm1hcCgoYmluZGluZykgPT4gKHtcbiAgICAgIGJpbmRpbmc6IGJpbmRpbmcsXG4gICAgICB2aXNpYmlsaXR5OiBHUFVTaGFkZXJTdGFnZS5DT01QVVRFIHwgR1BVU2hhZGVyU3RhZ2UuRlJBR01FTlQsXG4gICAgICBzdG9yYWdlVGV4dHVyZTogdGV4dHVyZXMuYmluZGluZ0xheW91dFtiaW5kaW5nXSxcbiAgICB9KSksXG4gIF07XG5cbiAgY29uc3Qgc2hhcmVkQmluZEdyb3VwRW50cmllcyA9IFtcbiAgICAuLi5PYmplY3QudmFsdWVzKEJJTkRJTkdTX1RFWFRVUkUpLm1hcCgoYmluZGluZykgPT4gKHtcbiAgICAgIGJpbmRpbmcsXG4gICAgICByZXNvdXJjZTogdGV4dHVyZXMudGV4dHVyZXNbYmluZGluZ10uY3JlYXRlVmlldygpLFxuICAgIH0pKSxcbiAgICAuLi5PYmplY3QudmFsdWVzKEJJTkRJTkdTX0JVRkZFUikubWFwKChiaW5kaW5nKSA9PiAoe1xuICAgICAgYmluZGluZyxcbiAgICAgIHJlc291cmNlOiB7IGJ1ZmZlcjogY2FudmFzX2J1ZmZlcnNbYmluZGluZ10gfSxcbiAgICB9KSksXG4gIF07XG5cbiAgY29uc3QgYmluZEdyb3VwTGF5b3V0U2ltdWxhdGUgPSBkZXZpY2UuY3JlYXRlQmluZEdyb3VwTGF5b3V0KHtcbiAgICBsYWJlbDogXCJiaW5kR3JvdXBMYXlvdXRTaW11bGF0ZVwiLFxuICAgIGVudHJpZXM6IFtcbiAgICAgIC4uLnNoYXJlZExheW91dEVudHJpZXMsXG4gICAgICAuLi5PYmplY3QudmFsdWVzKEJJTkRJTkdTX0FHRU5UUykubWFwKChiaW5kaW5nKSA9PiAoe1xuICAgICAgICBiaW5kaW5nOiBiaW5kaW5nLFxuICAgICAgICB2aXNpYmlsaXR5OiB2aXNpYmlsaXR5LFxuICAgICAgICBidWZmZXI6IHsgdHlwZTogXCJzdG9yYWdlXCIgYXMgR1BVQnVmZmVyQmluZGluZ1R5cGUgfSxcbiAgICAgIH0pKSxcbiAgICBdLFxuICB9KTtcblxuICBjb25zdCBiaW5kR3JvdXBTaW11bGF0ZSA9IGRldmljZS5jcmVhdGVCaW5kR3JvdXAoe1xuICAgIGxhYmVsOiBgQmluZCBHcm91cGAsXG4gICAgbGF5b3V0OiBiaW5kR3JvdXBMYXlvdXRTaW11bGF0ZSxcbiAgICBlbnRyaWVzOiBbXG4gICAgICAuLi5zaGFyZWRCaW5kR3JvdXBFbnRyaWVzLFxuICAgICAgLi4uT2JqZWN0LnZhbHVlcyhCSU5ESU5HU19BR0VOVFMpLm1hcCgoYmluZGluZykgPT4gKHtcbiAgICAgICAgYmluZGluZyxcbiAgICAgICAgcmVzb3VyY2U6IHsgYnVmZmVyOiBhZ2VudF9idWZmZXJzW2JpbmRpbmddIH0sXG4gICAgICB9KSksXG4gICAgXSxcbiAgfSk7XG5cbiAgY29uc3QgcGlwZWxpbmVMYXlvdXRTaW11bGF0ZSA9IGRldmljZS5jcmVhdGVQaXBlbGluZUxheW91dCh7XG4gICAgbGFiZWw6IFwicGlwZWxpbmVMYXlvdXRcIixcbiAgICBiaW5kR3JvdXBMYXlvdXRzOiBbYmluZEdyb3VwTGF5b3V0U2ltdWxhdGVdLFxuICB9KTtcblxuICBmdW5jdGlvbiBsaW5lQ29uc3RyYWludEZ1bmN0aW9uKHBhc3M6IEdQVUNvbXB1dGVQYXNzRW5jb2Rlcikge1xuICAgIHBhc3Muc2V0UGlwZWxpbmUoc2ltUGlwZWxpbmVzLm9yaWVudGF0aW9uVXBkYXRlKTtcbiAgICBwYXNzLmRpc3BhdGNoV29ya2dyb3VwcyhNQVhfQlVGRkVSX1dPUktHUk9VUF9DT1VOVCk7XG4gICAgcGFzcy5zZXRQaXBlbGluZShzaW1QaXBlbGluZXMuY29zc2VyYXRVcGRhdGUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdW5pZm9ybXMuYWN0aW5Db3NzZXJhdEl0ZXJhdGlvbnM7IGkrKykge1xuICAgICAgcGFzcy5kaXNwYXRjaFdvcmtncm91cHMoQlVGRkVSX1dPUktHUk9VUF9DT1VOVC5BQ1RJTik7XG4gICAgfVxuICAgIHBhc3Muc2V0UGlwZWxpbmUoc2ltUGlwZWxpbmVzLmxpbmVDb25zdHJhaW50KTtcbiAgICBwYXNzLmRpc3BhdGNoV29ya2dyb3VwcyhNQVhfQlVGRkVSX1dPUktHUk9VUF9DT1VOVCk7XG4gICAgcGFzcy5zZXRQaXBlbGluZShzaW1QaXBlbGluZXMubWVtYnJhbmVUYW5nZW50aWFsRmxvdyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB1bmlmb3Jtcy5tZW1icmFuZUZsb3dJdGVyYXRpb25zOyBpKyspIHtcbiAgICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKEJVRkZFUl9XT1JLR1JPVVBfQ09VTlQuTUVNQlJBTkUpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBTZXQgdXAgY29kZSBpbnN0cnVjdGlvbnNcbiAgY29uc3QgbW9kdWxlID0gYXdhaXQgY3JlYXRlU2hhZGVyKGRldmljZSwgc2ltdWxhdGVDb2RlLCBzaGFkZXJJbmNsdWRlcyk7XG5cbiAgY29uc3Qgc2ltUGlwZWxpbmVzID0gY3JlYXRlU2ltdWxhdGlvblBpcGVsaW5lcyhkZXZpY2UsIG1vZHVsZSwgcGlwZWxpbmVMYXlvdXRTaW11bGF0ZSk7XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIFJVTiB0aGUgcmVzZXQgc2hhZGVyIGZ1bmN0aW9uXG4gIGNvbnN0IHJlc2V0ID0gKCkgPT4ge1xuICAgIHdyaXRlVW5pZm9ybXMoKTtcbiAgICBkZXZpY2UucXVldWUud3JpdGVCdWZmZXIoYWdlbnRfYnVmZmVyc1tCSU5ESU5HU19BR0VOVFMuTUVDSEFOSUNBTF9MSU5LU10sIDAsIG5ldyBVaW50MzJBcnJheSg4ICogKDI1NiArIHVuaWZvcm1zLm1lbWJyYW5lQ291bnQpKSk7XG5cbiAgICBjb25zdCBlbmNvZGVyID0gZGV2aWNlLmNyZWF0ZUNvbW1hbmRFbmNvZGVyKCk7XG4gICAgY29uc3QgcGFzcyA9IGVuY29kZXIuYmVnaW5Db21wdXRlUGFzcygpO1xuXG4gICAgcGFzcy5zZXRCaW5kR3JvdXAoR1JPVVBfSU5ERVgsIGJpbmRHcm91cFNpbXVsYXRlKTtcblxuICAgIHBhc3Muc2V0UGlwZWxpbmUoc2ltUGlwZWxpbmVzLnJlc2V0QWN0aW4pO1xuICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKEJVRkZFUl9XT1JLR1JPVVBfQ09VTlQuQUNUSU4pO1xuXG4gICAgcGFzcy5zZXRQaXBlbGluZShzaW1QaXBlbGluZXMucmVzZXRNZW1icmFuZSk7XG4gICAgcGFzcy5kaXNwYXRjaFdvcmtncm91cHMoQlVGRkVSX1dPUktHUk9VUF9DT1VOVC5NRU1CUkFORSk7XG5cbiAgICBwYXNzLmVuZCgpO1xuICAgIGRldmljZS5xdWV1ZS5zdWJtaXQoW2VuY29kZXIuZmluaXNoKCldKTtcbiAgICBpZiAodW5pZm9ybXMuZ0FjdGluRmllbGQgfHwgdW5pZm9ybXMuYXJlYUNvbnNlcnZhdGlvbikgcnVuRW5jbG9zdXJlKGRldmljZSwgc2ltUGlwZWxpbmVzLCBiaW5kR3JvdXBTaW11bGF0ZSwgQlVGRkVSX1dPUktHUk9VUF9DT1VOVCwgYWN0dWFsSGVpZ2h0KTtcbiAgICB0ZWxlbWV0cnkucmVzZXQoKTtcbiAgfTtcbiAgcmVzZXQoKTtcblxuICBjb25zdCByZW5kZXJTaGFkZXIgPSBhd2FpdCBjcmVhdGVTaGFkZXIoZGV2aWNlLCByZW5kZXJDb2RlLCBzaGFkZXJJbmNsdWRlcyk7XG4gIGNvbnN0IHJlbmRlck1vZHVsZSA9IG5ldyBSZW5kZXJNb2R1bGUoXG4gICAgZGV2aWNlLFxuICAgIGNhbnZhcy5mb3JtYXQsXG4gICAgeyB3aWR0aDogYWN0dWFsV2lkdGgsIGhlaWdodDogYWN0dWFsSGVpZ2h0IH0sXG4gICAgcmVuZGVyU2hhZGVyLFxuICAgIHRleHR1cmVzLFxuICAgIHNoYXJlZExheW91dEVudHJpZXMsXG4gICAgc2hhcmVkQmluZEdyb3VwRW50cmllcyxcbiAgICB7IGJ1ZmZlcjogYWdlbnRfYnVmZmVyc1tCSU5ESU5HU19BR0VOVFMuTUVDSEFOSUNBTF9TTkFQU0hPVF0sIG9mZnNldDogMzIgKiAodW5pZm9ybXMuYWN0aW5Db3VudCArIHVuaWZvcm1zLm1lbWJyYW5lQ291bnQpLCBzaXplOiAzMiB9XG4gICk7XG4gIGZvciAoY29uc3QgW2tleSwgcGFyYW1ldGVyLCBsb3csIGhpZ2hdIG9mIFtcbiAgICBbXCJtb2RlXCIsIFwibWljcm9zY29wZVwiLCAwLCAxXSxcbiAgICBbXCJ6b29tXCIsIFwidmlld1pvb21cIiwgMSwgNl0sXG4gICAgW1wiZm9jdXNcIiwgXCJmb2N1c1wiLCAtMSwgMV0sXG4gICAgW1wiY29udHJhc3RcIiwgXCJvcHRpY2FsQ29udHJhc3RcIiwgMC4yLCAyLjVdLFxuICBdIGFzIGNvbnN0KSB7XG4gICAgaWYgKHVybFBhcmFtcy5oYXMocGFyYW1ldGVyKSkge1xuICAgICAgY29uc3QgdmFsdWUgPSBOdW1iZXIodXJsUGFyYW1zLmdldChwYXJhbWV0ZXIpKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUodmFsdWUpKSByZW5kZXJNb2R1bGUudmlld1trZXldID0gTWF0aC5tYXgobG93LCBNYXRoLm1pbihoaWdoLCB2YWx1ZSkpO1xuICAgIH1cbiAgfVxuICByZW5kZXJNb2R1bGUudmlldy5tb2RlID0gcmVuZGVyTW9kdWxlLnZpZXcubW9kZSA/IDEgOiAwO1xuICByZW5kZXJNb2R1bGUudmlldy5hdXRvRml0ID0gIXVybFBhcmFtcy5oYXMoXCJ2aWV3Wm9vbVwiKTtcbiAgY29uc3QgaW5pdGlhbFJhZGl1cyA9ICh1bmlmb3Jtcy5tZW1icmFuZUNvdW50ICogdW5pZm9ybXMubWVtYnJhbmVSZXN0TGVuZ3RoKSAvICgyICogTWF0aC5QSSk7XG4gIHJlbmRlck1vZHVsZS5zZXRDZWxsQm91bmRzKFxuICAgIGFjdHVhbFdpZHRoIC8gMiAtIGluaXRpYWxSYWRpdXMsXG4gICAgYWN0dWFsV2lkdGggLyAyICsgaW5pdGlhbFJhZGl1cyxcbiAgICBhY3R1YWxIZWlnaHQgLyAyIC0gaW5pdGlhbFJhZGl1cyxcbiAgICBhY3R1YWxIZWlnaHQgLyAyICsgaW5pdGlhbFJhZGl1c1xuICApO1xuICByZW5kZXJNb2R1bGUuZml0SW1tZWRpYXRlbHkoKTtcblxuICAvLyBTaG93IHRoZSBpbml0aWFsIHNvbHVibGUgY29tcGFydG1lbnQgZXZlbiB3aGVuIG9wZW5lZCBwYXVzZWQuIFRoaXMgd3JpdGVzXG4gIC8vIG9ubHkgdGhlIHZpc3VhbGl6YXRpb24gbWFzaywgbm90IHJlYWN0aW9uL3N0ZXJpYyBmaWVsZHMgb3IgcGh5c2ljYWwgc3RhdGUuXG4gIGlmICh1bmlmb3Jtcy5nQWN0aW5GaWVsZCkge1xuICAgIGNvbnN0IGVuY29kZXIgPSBkZXZpY2UuY3JlYXRlQ29tbWFuZEVuY29kZXIoKTtcbiAgICBjb25zdCBwYXNzID0gZW5jb2Rlci5iZWdpbkNvbXB1dGVQYXNzKCk7XG4gICAgcGFzcy5zZXRCaW5kR3JvdXAoMCwgYmluZEdyb3VwU2ltdWxhdGUpO1xuICAgIHBhc3Muc2V0UGlwZWxpbmUoc2ltUGlwZWxpbmVzLmRyYXdSZXNlcnZvaXIpO1xuICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKC4uLlRFWFRVUkVfV09SS0dST1VQX0NPVU5UKTtcbiAgICBwYXNzLmVuZCgpO1xuICAgIGRldmljZS5xdWV1ZS5zdWJtaXQoW2VuY29kZXIuZmluaXNoKCldKTtcbiAgICByZW5kZXJNb2R1bGUucmVuZGVyKGNhbnZhcy5jb250ZXh0KTtcbiAgfVxuXG4gIHZhciBmcmFtZU5yID0gMDtcbiAgY29uc3Qgc3Byb3V0cyA9IG5ldyBTcHJvdXRTY2hlZHVsZXIodW5pZm9ybXMuc3Byb3V0T25TdGVwcyArIHVuaWZvcm1zLnNwcm91dE9mZlN0ZXBzLCBzZWVkZWRSYW5kb20oc2VlZCBeIDB4YTM0MTMxNmMpKTtcbiAgY29uc3Qgc3Byb3V0U2l0ZXMgPSBuZXcgRmxvYXQzMkFycmF5KGludGVyYWN0aW9ucy5jb250cm9scy5kYXRhLCA4MCwgNCAqIE1BWF9TUFJPVVRfU0lURVMpO1xuXG4gIC8vIFJVTiB0aGUgc2ltIGNvbXB1dGUgZnVuY3Rpb24gYW5kIHJlbmRlciBwaXhlbHNcbiAgYXN5bmMgZnVuY3Rpb24gdGltZXN0ZXAoc3RlcENvdW50ID0gdW5pZm9ybXMuY29tcHV0ZVN0ZXBzUGVyRnJhbWUpIHtcbiAgICBpZiAocmVjb3ZlcnkuYWN0aXZlKSByZXR1cm47XG4gICAgdGltZSsrO1xuICAgIGlmIChjb250cm9sc0RpcnR5KSB7XG4gICAgICB3cml0ZVVuaWZvcm1zKCk7XG4gICAgICBjb250cm9sc0RpcnR5ID0gZmFsc2U7XG4gICAgfVxuICAgIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihpbnRlcmFjdGlvbnMuaW50ZXJhY3Rpb25zLmJ1ZmZlciwgMCwgaW50ZXJhY3Rpb25zLmludGVyYWN0aW9ucy5kYXRhKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcENvdW50OyBpKyspIHtcbiAgICAgIHNwcm91dHMudXBkYXRlKGZyYW1lTnIsIHVuaWZvcm1zLCBzcHJvdXRTaXRlcyk7XG4gICAgICBkZXZpY2UucXVldWUud3JpdGVCdWZmZXIoaW50ZXJhY3Rpb25zLmNvbnRyb2xzLmJ1ZmZlciwgODAsIHNwcm91dFNpdGVzKTtcbiAgICAgIHJ1blNpbXVsYXRpb25TdGVwKFxuICAgICAgICBkZXZpY2UsXG4gICAgICAgIHNpbVBpcGVsaW5lcyxcbiAgICAgICAgYmluZEdyb3VwU2ltdWxhdGUsXG4gICAgICAgIEJVRkZFUl9XT1JLR1JPVVBfQ09VTlQsXG4gICAgICAgIFRFWFRVUkVfV09SS0dST1VQX0NPVU5ULFxuICAgICAgICBsaW5lQ29uc3RyYWludEZ1bmN0aW9uLFxuICAgICAgICBmcmFtZU5yLFxuICAgICAgICBpID09PSBzdGVwQ291bnQgLSAxLFxuICAgICAgICAhISh1bmlmb3Jtcy5nQWN0aW5GaWVsZCB8fCB1bmlmb3Jtcy5hcmVhQ29uc2VydmF0aW9uKSxcbiAgICAgICAgISF1bmlmb3Jtcy5wb2xhcml0eU1vZGVcbiAgICAgICk7XG4gICAgICBmcmFtZU5yKys7XG4gICAgfVxuXG4gICAgcmVuZGVyTW9kdWxlLnJlbmRlcihjYW52YXMuY29udGV4dCk7XG4gICAgaWYgKHVuaWZvcm1zLmN1ZUVuYWJsZWQpIGRpc3BsYXlDdWUoKTtcbiAgICB0ZWxlbWV0cnkuc25hcHNob3QodGltZSwgY2FudmFzLmNhbnZhcyk7XG4gICAgaWYgKCFwYXVzZWQpIHRlbGVtZXRyeS51cGRhdGUodGltZSwgZnJhbWVOciwgdW5pZm9ybXMuZXF1aWxpYnJpdW1MaW5lRGlzdGFuY2UpLmNhdGNoKHN0b3BTaW11bGF0aW9uKTtcbiAgICBpZiAodGltZSAlIDMwID09PSAwKVxuICAgICAgbWVjaGFuaWNhbFN1bW1hcnkoKVxuICAgICAgICAudGhlbigoeyBtb3RvcnMsIHRldGhlcnMgfSkgPT4ge1xuICAgICAgICAgIGNvbnN0IHN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwibWVjaGFuaWNhbC1zdGF0dXNcIik7XG4gICAgICAgICAgaWYgKHN0YXR1cylcbiAgICAgICAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9IGBTZWVkICR7c2VlZH0gwrcgJHttb3RvcnN9IG1vdG9yIGxpbmtzIMK3ICR7dGV0aGVyc30gdGV0aGVycyDCtyBjb3J0ZXggJHt1bmlmb3Jtcy5jb3J0ZXhQb2x5bWVyaXphdGlvbiA+IDAgPyBcIm9uXCIgOiBcIm9mZlwifWA7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaChzdG9wU2ltdWxhdGlvbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBtZWNoYW5pY2FsU3VtbWFyeSgpIHtcbiAgICBjb25zdCBidWZmZXIgPSBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5NRUNIQU5JQ0FMX0xJTktTXTtcbiAgICBjb25zdCBzdGFnaW5nID0gZGV2aWNlLmNyZWF0ZUJ1ZmZlcih7IHNpemU6IGJ1ZmZlci5zaXplLCB1c2FnZTogR1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1QgfCBHUFVCdWZmZXJVc2FnZS5NQVBfUkVBRCB9KTtcbiAgICBjb25zdCBlbmNvZGVyID0gZGV2aWNlLmNyZWF0ZUNvbW1hbmRFbmNvZGVyKCk7XG4gICAgZW5jb2Rlci5jb3B5QnVmZmVyVG9CdWZmZXIoYnVmZmVyLCAwLCBzdGFnaW5nLCAwLCBidWZmZXIuc2l6ZSk7XG4gICAgZGV2aWNlLnF1ZXVlLnN1Ym1pdChbZW5jb2Rlci5maW5pc2goKV0pO1xuICAgIGF3YWl0IHN0YWdpbmcubWFwQXN5bmMoR1BVTWFwTW9kZS5SRUFEKTtcbiAgICBjb25zdCB3b3JkcyA9IG5ldyBVaW50MzJBcnJheShzdGFnaW5nLmdldE1hcHBlZFJhbmdlKCkpO1xuICAgIGxldCBtb3RvcnMgPSAwLFxuICAgICAgdGV0aGVycyA9IDAsXG4gICAgICBwb3N0ZXJpb3JUZXRoZXJzID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHdvcmRzLmxlbmd0aCAvIDg7IGkrKykge1xuICAgICAgaWYgKHdvcmRzW2kgKiA4XSkge1xuICAgICAgICBpZiAoaSA8IDI1NikgbW90b3JzKys7XG4gICAgICAgIGVsc2Uge1xuICAgICAgICAgIHRldGhlcnMrKztcbiAgICAgICAgICBjb25zdCBhcmMgPSAoaSAtIDI1NikgLyB1bmlmb3Jtcy5tZW1icmFuZUNvdW50O1xuICAgICAgICAgIGlmIChhcmMgPiAwLjI1ICYmIGFyYyA8IDAuNzUpIHBvc3RlcmlvclRldGhlcnMrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBzdGFnaW5nLnVubWFwKCk7XG4gICAgc3RhZ2luZy5kZXN0cm95KCk7XG4gICAgcmV0dXJuIHsgbW90b3JzLCB0ZXRoZXJzLCBwb3N0ZXJpb3JUZXRoZXJzIH07XG4gIH1cblxuICBjb25zdCBjdWVNYXJrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImN1ZS1tYXJrZXJcIikhO1xuICBmdW5jdGlvbiBkaXNwbGF5Q3VlKCkge1xuICAgIGN1ZU1hcmtlci5oaWRkZW4gPSAhdW5pZm9ybXMuY3VlRW5hYmxlZDtcbiAgICBjb25zdCByZWN0ID0gY2FudmFzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBwb2ludCA9IHJlbmRlck1vZHVsZS53b3JsZFRvU2NyZWVuKHVuaWZvcm1zLmN1ZVgsIHVuaWZvcm1zLmN1ZVkpO1xuICAgIGN1ZU1hcmtlci5zdHlsZS5sZWZ0ID0gYCR7cmVjdC5sZWZ0ICsgKHBvaW50LnggLyBhY3R1YWxXaWR0aCkgKiByZWN0LndpZHRofXB4YDtcbiAgICBjdWVNYXJrZXIuc3R5bGUudG9wID0gYCR7cmVjdC50b3AgKyAocG9pbnQueSAvIGFjdHVhbEhlaWdodCkgKiByZWN0LmhlaWdodH1weGA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJjdWUtc3RhdHVzXCIpIS50ZXh0Q29udGVudCA9IHVuaWZvcm1zLnBvbGFyaXR5TW9kZVxuICAgICAgPyBcIlBlcnNpc3RlbnQgaGVhZGluZyDCtyBkcmFnIHRvIHNldCBhIG5ldyBkaXJlY3Rpb24gwrcgRXNjIGZhY2VzIHJpZ2h0XCJcbiAgICAgIDogdW5pZm9ybXMuY3VlRW5hYmxlZFxuICAgICAgICA/IFwiUG9sYXJpdHkgY3VlIGFjdGl2ZSDCtyBkcmFnIHRvIG1vdmUgwrcgRXNjIHRvIGNsZWFyXCJcbiAgICAgICAgOiBcIkNsaWNrIG9yIGRyYWcgdGhlIGNhbnZhcyB0byBtb3ZlIHRoZSBhY3RpdmUgZWRnZVwiO1xuICB9XG4gIGZ1bmN0aW9uIHNldEN1ZSh4OiBudW1iZXIsIHk6IG51bWJlcikge1xuICAgIGlmICghTnVtYmVyLmlzRmluaXRlKHgpIHx8ICFOdW1iZXIuaXNGaW5pdGUoeSkpIHRocm93IG5ldyBFcnJvcihcIkN1ZSBjb29yZGluYXRlcyBtdXN0IGJlIGZpbml0ZVwiKTtcbiAgICB1bmlmb3Jtcy5jdWVYID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oYWN0dWFsV2lkdGgsIHgpKTtcbiAgICB1bmlmb3Jtcy5jdWVZID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oYWN0dWFsSGVpZ2h0LCB5KSk7XG4gICAgdW5pZm9ybXMuY3VlRW5hYmxlZCA9IDE7XG4gICAgY3VlVmVyc2lvbisrO1xuICAgIGNvbnRyb2xzRGlydHkgPSB0cnVlO1xuICAgIGxpdmVQZXJmb3JtYW5jZS5pbnB1dCgpO1xuICAgIGRpc3BsYXlDdWUoKTtcbiAgfVxuICBmdW5jdGlvbiBjbGVhckN1ZSgpIHtcbiAgICB1bmlmb3Jtcy5jdWVFbmFibGVkID0gMDtcbiAgICBjdWVWZXJzaW9uKys7XG4gICAgY29udHJvbHNEaXJ0eSA9IHRydWU7XG4gICAgbGl2ZVBlcmZvcm1hbmNlLmlucHV0KCk7XG4gICAgZGlzcGxheUN1ZSgpO1xuICB9XG4gIGFzeW5jIGZ1bmN0aW9uIGN1ZVN0YXRlKCkge1xuICAgIGNvbnN0IHN0YWdpbmcgPSBkZXZpY2UuY3JlYXRlQnVmZmVyKHsgc2l6ZTogMzIsIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5DT1BZX0RTVCB8IEdQVUJ1ZmZlclVzYWdlLk1BUF9SRUFEIH0pO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBlbmNvZGVyID0gZGV2aWNlLmNyZWF0ZUNvbW1hbmRFbmNvZGVyKCk7XG4gICAgICBlbmNvZGVyLmNvcHlCdWZmZXJUb0J1ZmZlcihhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5NRUNIQU5JQ0FMX1NOQVBTSE9UXSwgMzIgKiAodW5pZm9ybXMuYWN0aW5Db3VudCArIHVuaWZvcm1zLm1lbWJyYW5lQ291bnQgKyAxKSwgc3RhZ2luZywgMCwgMzIpO1xuICAgICAgZGV2aWNlLnF1ZXVlLnN1Ym1pdChbZW5jb2Rlci5maW5pc2goKV0pO1xuICAgICAgYXdhaXQgc3RhZ2luZy5tYXBBc3luYyhHUFVNYXBNb2RlLlJFQUQpO1xuICAgICAgY29uc3QgZGF0YSA9IHN0YWdpbmcuZ2V0TWFwcGVkUmFuZ2UoKSxcbiAgICAgICAgdSA9IG5ldyBVaW50MzJBcnJheShkYXRhKSxcbiAgICAgICAgZiA9IG5ldyBGbG9hdDMyQXJyYXkoZGF0YSk7XG4gICAgICByZXR1cm4geyBpbmRleDogdVs0XSwgdmVyc2lvbjogdVs1XSwgeDogZlswXSwgeTogZlsxXSwgYXhpc1g6IGZbMl0sIGF4aXNZOiBmWzNdLCBlbmFibGVkOiAhIXVuaWZvcm1zLmN1ZUVuYWJsZWQsIHN0ZXA6IGZyYW1lTnIgfTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgaWYgKHN0YWdpbmcubWFwU3RhdGUgPT09IFwibWFwcGVkXCIpIHN0YWdpbmcudW5tYXAoKTtcbiAgICAgIHN0YWdpbmcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuICBjYW52YXMuY2FudmFzLnN0eWxlLnRvdWNoQWN0aW9uID0gXCJub25lXCI7XG4gIGxldCBkcmFnZ2luZyA9IGZhbHNlO1xuICBjb25zdCBwb2ludEN1ZSA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICBjb25zdCByZWN0ID0gY2FudmFzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBwb2ludCA9IHJlbmRlck1vZHVsZS5zY3JlZW5Ub1dvcmxkKCgoZS5jbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogYWN0dWFsV2lkdGgsICgoZS5jbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogYWN0dWFsSGVpZ2h0KTtcbiAgICBzZXRDdWUocG9pbnQueCwgcG9pbnQueSk7XG4gIH07XG4gIGNhbnZhcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcihcInBvaW50ZXJkb3duXCIsIChlKSA9PiB7XG4gICAgaWYgKGUuYnV0dG9uICE9PSAwKSByZXR1cm47XG4gICAgZHJhZ2dpbmcgPSB0cnVlO1xuICAgIGNhbnZhcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgIHBvaW50Q3VlKGUpO1xuICB9KTtcbiAgY2FudmFzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFwicG9pbnRlcm1vdmVcIiwgKGUpID0+IHtcbiAgICBpZiAoZHJhZ2dpbmcpIHBvaW50Q3VlKGUpO1xuICB9KTtcbiAgY2FudmFzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFwicG9pbnRlcnVwXCIsICgpID0+IHtcbiAgICBkcmFnZ2luZyA9IGZhbHNlO1xuICB9KTtcbiAgY2FudmFzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFwicG9pbnRlcmNhbmNlbFwiLCAoKSA9PiB7XG4gICAgZHJhZ2dpbmcgPSBmYWxzZTtcbiAgfSk7XG4gIGNhbnZhcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcihcImxvc3Rwb2ludGVyY2FwdHVyZVwiLCAoKSA9PiB7XG4gICAgZHJhZ2dpbmcgPSBmYWxzZTtcbiAgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicmVzaXplXCIsICgpID0+IHtcbiAgICByZW5kZXJNb2R1bGUuZml0SW1tZWRpYXRlbHkoKTtcbiAgICB1cGRhdGVWaWV3KCk7XG4gIH0pO1xuICBkaXNwbGF5Q3VlKCk7XG5cbiAgZnVuY3Rpb24gdXBkYXRlVmlldygpIHtcbiAgICBkb2N1bWVudC5ib2R5LmRhdGFzZXQudmlldyA9IHJlbmRlck1vZHVsZS52aWV3Lm1vZGUgPyBcIm1pY3Jvc2NvcGVcIiA6IFwiZGlhZ25vc3RpY1wiO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiZGVtby10aXRsZVwiKSEudGV4dENvbnRlbnQgPSByZW5kZXJNb2R1bGUudmlldy5tb2RlID8gXCJDZWxsIMK3IHRyYW5zbWl0dGVkIGxpZ2h0XCIgOiBcIkV4cGxpY2l0IGZpbGFtZW50cyDCtyBkaWFnbm9zdGljc1wiO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwidmlldy16b29tLXZhbHVlXCIpIS50ZXh0Q29udGVudCA9IGAke3JlbmRlck1vZHVsZS52aWV3Lnpvb20udG9GaXhlZCgxKX3Dl2A7XG4gICAgcmVuZGVyTW9kdWxlLnJlbmRlcihjYW52YXMuY29udGV4dCk7XG4gICAgZGlzcGxheUN1ZSgpO1xuICB9XG4gIGNvbnN0IHZpZXdTZWxlY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcInZpZXctbW9kZVwiKSBhcyBIVE1MU2VsZWN0RWxlbWVudDtcbiAgdmlld1NlbGVjdC52YWx1ZSA9IFN0cmluZyhyZW5kZXJNb2R1bGUudmlldy5tb2RlKTtcbiAgdmlld1NlbGVjdC5hZGRFdmVudExpc3RlbmVyKFwiY2hhbmdlXCIsICgpID0+IHtcbiAgICByZW5kZXJNb2R1bGUudmlldy5tb2RlID0gTnVtYmVyKHZpZXdTZWxlY3QudmFsdWUpO1xuICAgIHVwZGF0ZVZpZXcoKTtcbiAgfSk7XG4gIGZvciAoY29uc3QgW2lkLCBrZXldIG9mIFtcbiAgICBbXCJ2aWV3LXpvb21cIiwgXCJ6b29tXCJdLFxuICAgIFtcInZpZXctZm9jdXNcIiwgXCJmb2N1c1wiXSxcbiAgICBbXCJ2aWV3LWNvbnRyYXN0XCIsIFwiY29udHJhc3RcIl0sXG4gIF0gYXMgY29uc3QpIHtcbiAgICBjb25zdCBpbnB1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIGlucHV0LnZhbHVlID0gU3RyaW5nKHJlbmRlck1vZHVsZS52aWV3W2tleV0pO1xuICAgIGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoXCJpbnB1dFwiLCAoKSA9PiB7XG4gICAgICByZW5kZXJNb2R1bGUudmlld1trZXldID0gTnVtYmVyKGlucHV0LnZhbHVlKTtcbiAgICAgIGlmIChrZXkgPT09IFwiem9vbVwiKSByZW5kZXJNb2R1bGUudmlldy5hdXRvRml0ID0gZmFsc2U7XG4gICAgICB1cGRhdGVWaWV3KCk7XG4gICAgfSk7XG4gIH1cbiAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiZm9sbG93LWNlbGxcIikgYXMgSFRNTElucHV0RWxlbWVudCkuYWRkRXZlbnRMaXN0ZW5lcihcImNoYW5nZVwiLCAoZSkgPT4ge1xuICAgIHJlbmRlck1vZHVsZS52aWV3LmZvbGxvdyA9IChlLnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS5jaGVja2VkO1xuICAgIHVwZGF0ZVZpZXcoKTtcbiAgfSk7XG4gIHVwZGF0ZVZpZXcoKTtcbiAgY29uc3Qgc2V0dGluZ3NQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiZGVtby1wYW5lbFwiKSE7XG4gIGNvbnN0IHNldHRpbmdzQnV0dG9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJ0b2dnbGUtc2V0dGluZ3NcIikhO1xuICBmdW5jdGlvbiBzZXRTZXR0aW5ncyhvcGVuOiBib29sZWFuKSB7XG4gICAgc2V0dGluZ3NQYW5lbC5oaWRkZW4gPSAhb3BlbjtcbiAgICBzZXR0aW5nc0J1dHRvbi5zZXRBdHRyaWJ1dGUoXCJhcmlhLWV4cGFuZGVkXCIsIFN0cmluZyhvcGVuKSk7XG4gICAgZG9jdW1lbnQuYm9keS5kYXRhc2V0LnNldHRpbmdzID0gb3BlbiA/IFwib3BlblwiIDogXCJjbG9zZWRcIjtcbiAgICBpZiAob3BlbikgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJjbG9zZS1zZXR0aW5nc1wiKSEuZm9jdXMoKTtcbiAgICBlbHNlIHNldHRpbmdzQnV0dG9uLmZvY3VzKCk7XG4gIH1cbiAgc2V0dGluZ3NCdXR0b24uYWRkRXZlbnRMaXN0ZW5lcihcImNsaWNrXCIsICgpID0+IHNldFNldHRpbmdzKHNldHRpbmdzUGFuZWwuaGlkZGVuKSk7XG4gIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiY2xvc2Utc2V0dGluZ3NcIikhLmFkZEV2ZW50TGlzdGVuZXIoXCJjbGlja1wiLCAoKSA9PiBzZXRTZXR0aW5ncyhmYWxzZSkpO1xuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImZpdC1jZWxsXCIpIS5hZGRFdmVudExpc3RlbmVyKFwiY2xpY2tcIiwgKCkgPT4ge1xuICAgIHJlbmRlck1vZHVsZS52aWV3LmF1dG9GaXQgPSB0cnVlO1xuICAgIHJlbmRlck1vZHVsZS52aWV3LmZvbGxvdyA9IHRydWU7XG4gICAgcmVuZGVyTW9kdWxlLmZpdEltbWVkaWF0ZWx5KCk7XG4gICAgdXBkYXRlVmlldygpO1xuICB9KTtcbiAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJyZXN0b3JlLWRlbW9cIikhLmFkZEV2ZW50TGlzdGVuZXIoXCJjbGlja1wiLCAoKSA9PiB7XG4gICAgbG9jYXRpb24uaHJlZiA9IGxvY2F0aW9uLnBhdGhuYW1lICsgXCI/ZGVtbz0xXCI7XG4gIH0pO1xuICBzZXR0aW5nc1BhbmVsLmFwcGVuZChkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImRpYWdub3N0aWNzXCIpISk7XG4gIHNldHRpbmdzUGFuZWwuYXBwZW5kKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiZnBzQ291bnRlclwiKSEpO1xuXG4gICh3aW5kb3cgYXMgYW55KS5maWxhbWVudERlbW8gPSB7XG4gICAgc2VlZCxcbiAgICB1bmlmb3JtcyxcbiAgICBncHVFcnJvcnMsXG4gICAgcnVudGltZUVycm9ycyxcbiAgICBjb250YWN0UmVjb3Zlcnk6IHJlY292ZXJ5LFxuICAgIHZpZXc6IHJlbmRlck1vZHVsZS52aWV3LFxuICAgIHJlZHJhdzogdXBkYXRlVmlldyxcbiAgICBzY3JlZW5Ub1dvcmxkOiAoeDogbnVtYmVyLCB5OiBudW1iZXIpID0+IHJlbmRlck1vZHVsZS5zY3JlZW5Ub1dvcmxkKHgsIHkpLFxuICAgIHNldEN1ZSxcbiAgICBjbGVhckN1ZSxcbiAgICBjdWVTdGF0ZSxcbiAgICBnZXQgcGF1c2VkKCkge1xuICAgICAgcmV0dXJuIHBhdXNlZDtcbiAgICB9LFxuICAgIGdldCBzdGVwKCkge1xuICAgICAgcmV0dXJuIGZyYW1lTnI7XG4gICAgfSxcbiAgICBwZXJmb3JtYW5jZVNuYXBzaG90OiAoKSA9PiAoeyAuLi5saXZlUGVyZm9ybWFuY2Uuc25hcHNob3QoKSwgZGlhZ25vc3RpY3M6IHsgLi4udGVsZW1ldHJ5LnRpbWluZ3MgfSB9KSxcbiAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcGxheTogKCkgPT4ge1xuICAgICAgc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIGFzeW5jIGFkdmFuY2Uoc3RlcHM6IG51bWJlcikge1xuICAgICAgaWYgKCFwYXVzZWQgfHwgcmVjb3ZlcnkuYWN0aXZlIHx8IG1hbnVhbEFkdmFuY2VQZW5kaW5nIHx8ICFOdW1iZXIuaXNJbnRlZ2VyKHN0ZXBzKSB8fCBzdGVwcyA8IDAgfHwgc3RlcHMgPiAyMDAwKVxuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXCJQYXVzZSBhbmQgcmVxdWVzdCBvbmUgYmF0Y2ggb2YgMOKAkzIwMDAgd2hvbGUgc3RlcHNcIik7XG4gICAgICBtYW51YWxBZHZhbmNlUGVuZGluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBkZXZpY2UucXVldWUub25TdWJtaXR0ZWRXb3JrRG9uZSgpO1xuICAgICAgICBmb3IgKGxldCByZW1haW5pbmcgPSBzdGVwczsgcmVtYWluaW5nID4gMDsgKSB7XG4gICAgICAgICAgYXdhaXQgcmVjb3Zlcnkud2FpdCgpO1xuICAgICAgICAgIGlmIChydW50aW1lRXJyb3JzLmxlbmd0aCkgdGhyb3cgbmV3IEVycm9yKHJ1bnRpbWVFcnJvcnMuam9pbihcIlxcblwiKSk7XG4gICAgICAgICAgY29uc3QgYmF0Y2ggPSBNYXRoLm1pbigyMCwgcmVtYWluaW5nKTtcbiAgICAgICAgICBhd2FpdCB0aW1lc3RlcChiYXRjaCk7XG4gICAgICAgICAgcmVtYWluaW5nIC09IGJhdGNoO1xuICAgICAgICAgIGF3YWl0IGRldmljZS5xdWV1ZS5vblN1Ym1pdHRlZFdvcmtEb25lKCk7XG4gICAgICAgICAgaWYgKGdwdUVycm9ycy5sZW5ndGgpIHRocm93IG5ldyBFcnJvcihncHVFcnJvcnMuam9pbihcIlxcblwiKSk7XG4gICAgICAgIH1cbiAgICAgICAgYXdhaXQgdGVsZW1ldHJ5LnVwZGF0ZSh0aW1lLCBmcmFtZU5yLCB1bmlmb3Jtcy5lcXVpbGlicml1bUxpbmVEaXN0YW5jZSwgdHJ1ZSk7XG4gICAgICAgIGF3YWl0IHJlY292ZXJ5LndhaXQoKTtcbiAgICAgICAgaWYgKHJ1bnRpbWVFcnJvcnMubGVuZ3RoKSB0aHJvdyBuZXcgRXJyb3IocnVudGltZUVycm9ycy5qb2luKFwiXFxuXCIpKTtcbiAgICAgICAgdXBkYXRlVmlldygpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImZwc0NvdW50ZXJcIikhLnRleHRDb250ZW50ID0gYFBhdXNlZCDCtyBzdGVwICR7ZnJhbWVOcn1gO1xuICAgICAgICByZXR1cm4geyBzdGF0czogdGVsZW1ldHJ5Lmhpc3RvcnkuYXQoLTEpLCBsaW5rczogYXdhaXQgbWVjaGFuaWNhbFN1bW1hcnkoKSwgZ3B1RXJyb3JzIH07XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBtYW51YWxBZHZhbmNlUGVuZGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0sXG4gIH07XG5cbiAgaWYgKHVybFBhcmFtcy5oYXMoXCJtZWNoYW5pY3NUZXN0XCIpKSB7XG4gICAgKHdpbmRvdyBhcyBhbnkpLmZpbGFtZW50RGVtby50ZXN0UmVuZXdhbCA9ICgpID0+IHtcbiAgICAgIGlmICghcGF1c2VkKSB0aHJvdyBFcnJvcihcIlBhdXNlIGJlZm9yZSBkZXN0cnVjdGl2ZSByZW5ld2FsIGZpeHR1cmVzXCIpO1xuICAgICAgcmV0dXJuIHRlc3RSZW5ld2FsKFxuICAgICAgICBkZXZpY2UsXG4gICAgICAgIHtcbiAgICAgICAgICBhY3RpbjogYWdlbnRfYnVmZmVyc1tCSU5ESU5HU19BR0VOVFMuQUNUSU5dLFxuICAgICAgICAgIG1lbWJyYW5lOiBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5NRU1CUkFORV0sXG4gICAgICAgICAgbGlua3M6IGFnZW50X2J1ZmZlcnNbQklORElOR1NfQUdFTlRTLk1FQ0hBTklDQUxfTElOS1NdLFxuICAgICAgICAgIHNuYXBzaG90OiBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5NRUNIQU5JQ0FMX1NOQVBTSE9UXSxcbiAgICAgICAgfSxcbiAgICAgICAgeyBhY3RpbjogdW5pZm9ybXMuYWN0aW5Db3VudCwgbWVtYnJhbmU6IHVuaWZvcm1zLm1lbWJyYW5lQ291bnQgfSxcbiAgICAgICAgKHZhbHVlcykgPT4ge1xuICAgICAgICAgIE9iamVjdC5hc3NpZ24odW5pZm9ybXMsIHZhbHVlcyk7XG4gICAgICAgICAgd3JpdGVVbmlmb3JtcygpO1xuICAgICAgICB9LFxuICAgICAgICAoa2luZCwgcmVwZWF0cyA9IDEpID0+IHtcbiAgICAgICAgICBjb25zdCBlbmNvZGVyID0gZGV2aWNlLmNyZWF0ZUNvbW1hbmRFbmNvZGVyKCksXG4gICAgICAgICAgICBwYXNzID0gZW5jb2Rlci5iZWdpbkNvbXB1dGVQYXNzKCk7XG4gICAgICAgICAgcGFzcy5zZXRCaW5kR3JvdXAoMCwgYmluZEdyb3VwU2ltdWxhdGUpO1xuICAgICAgICAgIGlmIChraW5kID09PSBcInBvbGFyaXR5XCIpIHtcbiAgICAgICAgICAgIHBhc3Muc2V0UGlwZWxpbmUoc2ltUGlwZWxpbmVzLm1lYXN1cmVFbmNsb3N1cmUpO1xuICAgICAgICAgICAgcGFzcy5kaXNwYXRjaFdvcmtncm91cHMoMSk7XG4gICAgICAgICAgICBwYXNzLnNldFBpcGVsaW5lKHNpbVBpcGVsaW5lcy5yZXNvbHZlQ3VlKTtcbiAgICAgICAgICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKDEpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gXCJ0dXJub3ZlclwiKSB7XG4gICAgICAgICAgICBwYXNzLnNldFBpcGVsaW5lKHNpbVBpcGVsaW5lcy51bmJpbmRNaW5Qb2xlKTtcbiAgICAgICAgICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKEJVRkZFUl9XT1JLR1JPVVBfQ09VTlQuQUNUSU4pO1xuICAgICAgICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gXCJtb3RvclwiKSB7XG4gICAgICAgICAgICBwYXNzLnNldFBpcGVsaW5lKHNpbVBpcGVsaW5lcy5zbmFwc2hvdE1lY2hhbmljcyk7XG4gICAgICAgICAgICBwYXNzLmRpc3BhdGNoV29ya2dyb3VwcyhCVUZGRVJfV09SS0dST1VQX0NPVU5ULkFDVElOICsgQlVGRkVSX1dPUktHUk9VUF9DT1VOVC5NRU1CUkFORSk7XG4gICAgICAgICAgICBwYXNzLnNldFBpcGVsaW5lKHNpbVBpcGVsaW5lcy5tb3RvckxpbmtzKTtcbiAgICAgICAgICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKDEpO1xuICAgICAgICAgICAgcGFzcy5zZXRQaXBlbGluZShzaW1QaXBlbGluZXMuYXBwbHlNZWNoYW5pY2FsRm9yY2VzKTtcbiAgICAgICAgICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKEJVRkZFUl9XT1JLR1JPVVBfQ09VTlQuQUNUSU4gKyBCVUZGRVJfV09SS0dST1VQX0NPVU5ULk1FTUJSQU5FKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcGFzcy5zZXRQaXBlbGluZShzaW1QaXBlbGluZXMuYWN0aW5lc1RvVGV4dHVyZXMpO1xuICAgICAgICAgICAgcGFzcy5kaXNwYXRjaFdvcmtncm91cHMoQlVGRkVSX1dPUktHUk9VUF9DT1VOVC5BQ1RJTik7XG4gICAgICAgICAgICBwYXNzLnNldFBpcGVsaW5lKHNpbVBpcGVsaW5lcy5zbmFwc2hvdE1lY2hhbmljcyk7XG4gICAgICAgICAgICBwYXNzLmRpc3BhdGNoV29ya2dyb3VwcyhCVUZGRVJfV09SS0dST1VQX0NPVU5ULkFDVElOICsgQlVGRkVSX1dPUktHUk9VUF9DT1VOVC5NRU1CUkFORSk7XG4gICAgICAgICAgICBwYXNzLnNldFBpcGVsaW5lKHNpbVBpcGVsaW5lcy5tZW1icmFuZVRldGhlcnMpO1xuICAgICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByZXBlYXRzOyBpKyspIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKEJVRkZFUl9XT1JLR1JPVVBfQ09VTlQuTUVNQlJBTkUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBwYXNzLmVuZCgpO1xuICAgICAgICAgIGRldmljZS5xdWV1ZS5zdWJtaXQoW2VuY29kZXIuZmluaXNoKCldKTtcbiAgICAgICAgfVxuICAgICAgKTtcbiAgICB9O1xuICAgICh3aW5kb3cgYXMgYW55KS5maWxhbWVudERlbW8udGVzdEVuY2xvc3VyZSA9ICgpID0+IHtcbiAgICAgIGlmICghcGF1c2VkKSB0aHJvdyBuZXcgRXJyb3IoXCJQYXVzZSBiZWZvcmUgcnVubmluZyBkZXN0cnVjdGl2ZSBlbmNsb3N1cmUgZml4dHVyZXNcIik7XG4gICAgICByZXR1cm4gdGVzdEVuY2xvc3VyZShcbiAgICAgICAgZGV2aWNlLFxuICAgICAgICB7IGFjdGluOiBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5BQ1RJTl0sIG1lbWJyYW5lOiBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5NRU1CUkFORV0gfSxcbiAgICAgICAgeyBhY3RpbjogdW5pZm9ybXMuYWN0aW5Db3VudCwgbWVtYnJhbmU6IHVuaWZvcm1zLm1lbWJyYW5lQ291bnQgfSxcbiAgICAgICAgKCkgPT4gcnVuRW5jbG9zdXJlKGRldmljZSwgc2ltUGlwZWxpbmVzLCBiaW5kR3JvdXBTaW11bGF0ZSwgQlVGRkVSX1dPUktHUk9VUF9DT1VOVCwgYWN0dWFsSGVpZ2h0KSxcbiAgICAgICAgKGZpeGVkQXJlYSwgYXJlYSkgPT4ge1xuICAgICAgICAgIHVuaWZvcm1zLmdBY3RpbkZpZWxkID0gMTtcbiAgICAgICAgICB1bmlmb3Jtcy5hcmVhQ29uc2VydmF0aW9uID0gZml4ZWRBcmVhID8gMSA6IDA7XG4gICAgICAgICAgdW5pZm9ybXMubWVtYnJhbmVSZXN0TGVuZ3RoID0gTWF0aC5zcXJ0KDQgKiBNYXRoLlBJICogYXJlYSkgLyB1bmlmb3Jtcy5tZW1icmFuZUNvdW50O1xuICAgICAgICAgIHdyaXRlVW5pZm9ybXMoKTtcbiAgICAgICAgfVxuICAgICAgKTtcbiAgICB9O1xuICAgICh3aW5kb3cgYXMgYW55KS5maWxhbWVudERlbW8udGVzdE1lY2hhbmljcyA9ICgpID0+IHtcbiAgICAgIGlmICghcGF1c2VkKSB0aHJvdyBuZXcgRXJyb3IoXCJQYXVzZSBiZWZvcmUgcnVubmluZyBkZXN0cnVjdGl2ZSBtZWNoYW5pY2FsIGZpeHR1cmVzXCIpO1xuICAgICAgcmV0dXJuIHRlc3RNZWNoYW5pY3MoXG4gICAgICAgIGRldmljZSxcbiAgICAgICAge1xuICAgICAgICAgIGFjdGluOiBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5BQ1RJTl0sXG4gICAgICAgICAgbWVtYnJhbmU6IGFnZW50X2J1ZmZlcnNbQklORElOR1NfQUdFTlRTLk1FTUJSQU5FXSxcbiAgICAgICAgICBsaW5rczogYWdlbnRfYnVmZmVyc1tCSU5ESU5HU19BR0VOVFMuTUVDSEFOSUNBTF9MSU5LU10sXG4gICAgICAgICAgZm9yY2VzOiBhZ2VudF9idWZmZXJzW0JJTkRJTkdTX0FHRU5UUy5NRUNIQU5JQ0FMX0ZPUkNFU10sXG4gICAgICAgIH0sXG4gICAgICAgIHsgYWN0aW46IHVuaWZvcm1zLmFjdGluQ291bnQsIG1lbWJyYW5lOiB1bmlmb3Jtcy5tZW1icmFuZUNvdW50IH0sXG4gICAgICAgICgpID0+IHtcbiAgICAgICAgICBjb25zdCBlbmNvZGVyID0gZGV2aWNlLmNyZWF0ZUNvbW1hbmRFbmNvZGVyKCk7XG4gICAgICAgICAgY29uc3QgcGFzcyA9IGVuY29kZXIuYmVnaW5Db21wdXRlUGFzcygpO1xuICAgICAgICAgIHBhc3Muc2V0QmluZEdyb3VwKDAsIGJpbmRHcm91cFNpbXVsYXRlKTtcbiAgICAgICAgICBjb25zdCBjb3VudCA9IE1hdGguY2VpbCgodW5pZm9ybXMuYWN0aW5Db3VudCArIHVuaWZvcm1zLm1lbWJyYW5lQ291bnQpIC8gV09SS0dST1VQX1NJWkUpO1xuICAgICAgICAgIGZvciAoY29uc3QgW3BpcGVsaW5lLCBncm91cHNdIG9mIFtcbiAgICAgICAgICAgIFtzaW1QaXBlbGluZXMucmVzb2x2ZUN1ZSwgMV0sXG4gICAgICAgICAgICBbc2ltUGlwZWxpbmVzLnNuYXBzaG90TWVjaGFuaWNzLCBjb3VudF0sXG4gICAgICAgICAgICBbc2ltUGlwZWxpbmVzLm1vdG9yTGlua3MsIDFdLFxuICAgICAgICAgICAgW3NpbVBpcGVsaW5lcy5tZW1icmFuZVRldGhlcnMsIEJVRkZFUl9XT1JLR1JPVVBfQ09VTlQuTUVNQlJBTkVdLFxuICAgICAgICAgICAgW3NpbVBpcGVsaW5lcy5hcHBseU1lY2hhbmljYWxGb3JjZXMsIGNvdW50XSxcbiAgICAgICAgICBdIGFzIGNvbnN0KSB7XG4gICAgICAgICAgICBwYXNzLnNldFBpcGVsaW5lKHBpcGVsaW5lKTtcbiAgICAgICAgICAgIHBhc3MuZGlzcGF0Y2hXb3JrZ3JvdXBzKGdyb3Vwcyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHBhc3MuZW5kKCk7XG4gICAgICAgICAgZGV2aWNlLnF1ZXVlLnN1Ym1pdChbZW5jb2Rlci5maW5pc2goKV0pO1xuICAgICAgICB9LFxuICAgICAgICAoc3RyZW5ndGgsIGNvdXBsaW5nLCBkcmFnKSA9PiB7XG4gICAgICAgICAgdW5pZm9ybXMubXlvc2luU3RyZW5ndGggPSBzdHJlbmd0aDtcbiAgICAgICAgICB1bmlmb3Jtcy5tZW1icmFuZUNvdXBsaW5nID0gY291cGxpbmc7XG4gICAgICAgICAgdW5pZm9ybXMuc3Vic3RyYXRlRHJhZyA9IGRyYWc7XG4gICAgICAgICAgdW5pZm9ybXMuY3VlRW5hYmxlZCA9IDA7XG4gICAgICAgICAgd3JpdGVVbmlmb3JtcygpO1xuICAgICAgICB9XG4gICAgICApO1xuICAgIH07XG4gIH1cblxuICBjb25zdCBwYXVzZUJ1dHRvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwicGF1c2UtZGVtb1wiKSE7XG4gIHBhdXNlQnV0dG9uLnRleHRDb250ZW50ID0gcGF1c2VkID8gXCJSZXN1bWVcIiA6IFwiUGF1c2VcIjtcbiAgcGF1c2VCdXR0b24uYWRkRXZlbnRMaXN0ZW5lcihcImNsaWNrXCIsICgpID0+IHtcbiAgICBzZXRQYXVzZWQoIXBhdXNlZCk7XG4gIH0pO1xuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcInJlc2V0LWRlbW9cIikhLmFkZEV2ZW50TGlzdGVuZXIoXCJjbGlja1wiLCAoKSA9PiBsb2NhdGlvbi5yZWxvYWQoKSk7XG4gIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiY2xlYXItY3VlXCIpIS5hZGRFdmVudExpc3RlbmVyKFwiY2xpY2tcIiwgY2xlYXJDdWUpO1xuICBjb25zdCBzdGVwQnV0dG9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJzdGVwLWRlbW9cIikgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGFzeW5jIGZ1bmN0aW9uIHNpbmdsZVN0ZXAoKSB7XG4gICAgaWYgKHN0ZXBCdXR0b24uZGlzYWJsZWQpIHJldHVybjtcbiAgICBzdGVwQnV0dG9uLmRpc2FibGVkID0gdHJ1ZTtcbiAgICBzZXRQYXVzZWQodHJ1ZSk7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0ICh3aW5kb3cgYXMgYW55KS5maWxhbWVudERlbW8uYWR2YW5jZSgxKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgc3RvcFNpbXVsYXRpb24oZXJyb3IpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBzdGVwQnV0dG9uLmRpc2FibGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG4gIHN0ZXBCdXR0b24uYWRkRXZlbnRMaXN0ZW5lcihcImNsaWNrXCIsIHNpbmdsZVN0ZXApO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcImtleWRvd25cIiwgKGV2ZW50KSA9PiB7XG4gICAgaWYgKGV2ZW50LmtleSA9PT0gXCJFc2NhcGVcIiAmJiAhc2V0dGluZ3NQYW5lbC5oaWRkZW4pIHtcbiAgICAgIHNldFNldHRpbmdzKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGV2ZW50LmN0cmxLZXkgfHwgZXZlbnQubWV0YUtleSB8fCBldmVudC5hbHRLZXkpIHJldHVybjtcbiAgICBpZiAoKGV2ZW50LnRhcmdldCBhcyBIVE1MRWxlbWVudCk/LmNsb3Nlc3QoXCJpbnB1dCxzZWxlY3QsdGV4dGFyZWEsYnV0dG9uLFtjb250ZW50ZWRpdGFibGU9dHJ1ZV1cIikgfHwgZXZlbnQucmVwZWF0KSByZXR1cm47XG4gICAgaWYgKGV2ZW50LmNvZGUgPT09IFwiU3BhY2VcIikge1xuICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNldFBhdXNlZCghcGF1c2VkKTtcbiAgICB9IGVsc2UgaWYgKGV2ZW50LmtleS50b0xvd2VyQ2FzZSgpID09PSBcIm5cIikge1xuICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHZvaWQgc2luZ2xlU3RlcCgpO1xuICAgIH0gZWxzZSBpZiAoZXZlbnQua2V5ID09PSBcIkVzY2FwZVwiKSB7XG4gICAgICBjbGVhckN1ZSgpO1xuICAgIH0gZWxzZSBpZiAoZXZlbnQua2V5LnRvTG93ZXJDYXNlKCkgPT09IFwiclwiKSB7XG4gICAgICBsb2NhdGlvbi5yZWxvYWQoKTtcbiAgICB9XG4gIH0pO1xuICBmb3IgKGNvbnN0IGtleSBvZiBbXCJsYW1lbGxpcG9kaXVtU3RyZW5ndGhcIiwgXCJteW9zaW5TdHJlbmd0aFwiLCBcIm1lbWJyYW5lQ291cGxpbmdcIl0gYXMgY29uc3QpIHtcbiAgICBjb25zdCBzbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgbGl2ZS0ke2tleX1gKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIGNvbnN0IHZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHZhbHVlLSR7a2V5fWApITtcbiAgICBzbGlkZXIudmFsdWUgPSBTdHJpbmcodW5pZm9ybXNba2V5XSk7XG4gICAgdmFsdWUudGV4dENvbnRlbnQgPSB1bmlmb3Jtc1trZXldLnRvRml4ZWQoa2V5ID09PSBcImxhbWVsbGlwb2RpdW1TdHJlbmd0aFwiID8gMiA6IDMpO1xuICAgIHNsaWRlci5hZGRFdmVudExpc3RlbmVyKFwiaW5wdXRcIiwgKCkgPT4ge1xuICAgICAgdW5pZm9ybXNba2V5XSA9IE51bWJlcihzbGlkZXIudmFsdWUpO1xuICAgICAgdmFsdWUudGV4dENvbnRlbnQgPSB1bmlmb3Jtc1trZXldLnRvRml4ZWQoa2V5ID09PSBcImxhbWVsbGlwb2RpdW1TdHJlbmd0aFwiID8gMiA6IDMpO1xuICAgICAgY29udHJvbHNEaXJ0eSA9IHRydWU7XG4gICAgICBsaXZlUGVyZm9ybWFuY2UuaW5wdXQoKTtcbiAgICB9KTtcbiAgfVxuICBjb25zdCBhZGFwdGl2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiYWRhcHRpdmUtZnJhbWVzXCIpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIGFkYXB0aXZlLmNoZWNrZWQgPSAhIXVuaWZvcm1zLmFkYXB0aXZlRnJhbWVzO1xuICBhZGFwdGl2ZS5hZGRFdmVudExpc3RlbmVyKFwiY2hhbmdlXCIsICgpID0+IHtcbiAgICB1bmlmb3Jtcy5hZGFwdGl2ZUZyYW1lcyA9IGFkYXB0aXZlLmNoZWNrZWQgPyAxIDogMDtcbiAgICBsaXZlUGVyZm9ybWFuY2UuaW5wdXQoKTtcbiAgfSk7XG4gIGNvbnN0IGNlbGxTaXplID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJjZWxsLXNpemVcIikgYXMgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGNvbnN0IGNvbXBhY3RMaW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJjb21wYWN0LWRlbW9cIikgYXMgSFRNTEFuY2hvckVsZW1lbnQ7XG4gIGNvbnN0IGNvbXBhY3RVcmwgPSBuZXcgVVJMKGNvbXBhY3RMaW5rLmhyZWYpO1xuICBjb21wYWN0VXJsLnNlYXJjaFBhcmFtcy5zZXQoXCJzZWVkXCIsIFN0cmluZyhzZWVkKSk7XG4gIGNvbXBhY3RMaW5rLmhyZWYgPSBjb21wYWN0VXJsLnRvU3RyaW5nKCk7XG4gIGNvbnN0IHJlbmV3YWxMaW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJyZW5ld2FsLWRlbW9cIikgYXMgSFRNTEFuY2hvckVsZW1lbnQ7XG4gIGNvbnN0IHJlbmV3YWxVcmwgPSBuZXcgVVJMKHJlbmV3YWxMaW5rLmhyZWYpO1xuICByZW5ld2FsVXJsLnNlYXJjaFBhcmFtcy5zZXQoXCJzZWVkXCIsIFN0cmluZyhzZWVkKSk7XG4gIHJlbmV3YWxMaW5rLmhyZWYgPSByZW5ld2FsVXJsLnRvU3RyaW5nKCk7XG4gIGNvbnN0IHNlbGVjdGVkU2l6ZSA9IFN0cmluZyh1bmlmb3Jtcy5tZW1icmFuZVJlc3RMZW5ndGgpO1xuICBpZiAoIVsuLi5jZWxsU2l6ZS5vcHRpb25zXS5zb21lKChvcHRpb24pID0+IG9wdGlvbi52YWx1ZSA9PT0gc2VsZWN0ZWRTaXplKSkge1xuICAgIGNlbGxTaXplLmFkZChuZXcgT3B0aW9uKGAke01hdGgucm91bmQoMTUwICogdW5pZm9ybXMubWVtYnJhbmVSZXN0TGVuZ3RoKX0lIChjdXN0b20pYCwgc2VsZWN0ZWRTaXplKSk7XG4gIH1cbiAgY2VsbFNpemUudmFsdWUgPSBzZWxlY3RlZFNpemU7XG4gIGNlbGxTaXplLmFkZEV2ZW50TGlzdGVuZXIoXCJjaGFuZ2VcIiwgKCkgPT4ge1xuICAgIGNvbnN0IG5leHQgPSBuZXcgVVJMKGxvY2F0aW9uLmhyZWYpO1xuICAgIG5leHQuc2VhcmNoUGFyYW1zLnNldChcIm1lbWJyYW5lUmVzdExlbmd0aFwiLCBjZWxsU2l6ZS52YWx1ZSk7XG4gICAgbG9jYXRpb24uaHJlZiA9IG5leHQudG9TdHJpbmcoKTtcbiAgfSk7XG4gIGZvciAoY29uc3QgbmFtZSBvZiBbXCJnQWN0aW5GaWVsZFwiLCBcImFyZWFDb25zZXJ2YXRpb25cIl0gYXMgY29uc3QpIHtcbiAgICBjb25zdCBjaGVja2JveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKG5hbWUpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgY2hlY2tib3guY2hlY2tlZCA9IHVuaWZvcm1zW25hbWVdID4gMDtcbiAgICBjaGVja2JveC5hZGRFdmVudExpc3RlbmVyKFwiY2hhbmdlXCIsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSBuZXcgVVJMKGxvY2F0aW9uLmhyZWYpO1xuICAgICAgbmV4dC5zZWFyY2hQYXJhbXMuc2V0KG5hbWUsIGNoZWNrYm94LmNoZWNrZWQgPyBcIjFcIiA6IFwiMFwiKTtcbiAgICAgIGxvY2F0aW9uLmhyZWYgPSBuZXh0LnRvU3RyaW5nKCk7XG4gICAgfSk7XG4gIH1cbiAgY29uc3QgY29ydGV4VG9nZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJjb3J0ZXgtdG9nZ2xlXCIpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIGNvcnRleFRvZ2dsZS5jaGVja2VkID0gdW5pZm9ybXMuY29ydGV4UG9seW1lcml6YXRpb24gPiAwO1xuICBjb3J0ZXhUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcihcImNoYW5nZVwiLCAoKSA9PiB7XG4gICAgY29uc3QgbmV4dCA9IG5ldyBVUkwobG9jYXRpb24uaHJlZik7XG4gICAgbmV4dC5zZWFyY2hQYXJhbXMuc2V0KFwiY29ydGV4UG9seW1lcml6YXRpb25cIiwgY29ydGV4VG9nZ2xlLmNoZWNrZWQgPyBcIjAuMDNcIiA6IFwiMFwiKTtcbiAgICBsb2NhdGlvbi5ocmVmID0gbmV4dC50b1N0cmluZygpO1xuICB9KTtcbiAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJtZWNoYW5pY2FsLXN0YXR1c1wiKSEudGV4dENvbnRlbnQgPSBgU2VlZCAke3NlZWR9IMK3IG1vdG9yICR7dW5pZm9ybXMubXlvc2luU3RyZW5ndGh9IMK3IGNvdXBsaW5nICR7dW5pZm9ybXMubWVtYnJhbmVDb3VwbGluZ31gO1xuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImVuY2xvc3VyZS1zdGF0dXNcIikhLnRleHRDb250ZW50ID1cbiAgICBgRy1hY3RpbjogJHt1bmlmb3Jtcy5nQWN0aW5GaWVsZCA/IFwiY29uc2VydmVkLCB3ZWxsLW1peGVkIHBvb2xcIiA6IFwibGVnYWN5IHBhcnRpY2xlc1wifSDCtyBhcmVhOiAke3VuaWZvcm1zLmFyZWFDb25zZXJ2YXRpb24gPyBcImNvbnN0cmFpbmVkXCIgOiBcImZyZWVcIn1gO1xuICBmb3IgKGNvbnN0IGFuY2hvciBvZiBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxBbmNob3JFbGVtZW50PihcIltkYXRhLWNhc2VdXCIpKSB7XG4gICAgY29uc3QgbmV4dCA9IG5ldyBVUkwoYW5jaG9yLmhyZWYpO1xuICAgIG5leHQuc2VhcmNoUGFyYW1zLnNldChcInNlZWRcIiwgU3RyaW5nKHNlZWQpKTtcbiAgICBuZXh0LnNlYXJjaFBhcmFtcy5zZXQoXCJjb3J0ZXhQb2x5bWVyaXphdGlvblwiLCBTdHJpbmcodW5pZm9ybXMuY29ydGV4UG9seW1lcml6YXRpb24pKTtcbiAgICBuZXh0LnNlYXJjaFBhcmFtcy5zZXQoXCJtZW1icmFuZVJlc3RMZW5ndGhcIiwgU3RyaW5nKHVuaWZvcm1zLm1lbWJyYW5lUmVzdExlbmd0aCkpO1xuICAgIG5leHQuc2VhcmNoUGFyYW1zLnNldChcImFjdGluQ291bnRcIiwgU3RyaW5nKHVuaWZvcm1zLmFjdGluQ291bnQpKTtcbiAgICBuZXh0LnNlYXJjaFBhcmFtcy5zZXQoXCJnQWN0aW5GaWVsZFwiLCBTdHJpbmcodW5pZm9ybXMuZ0FjdGluRmllbGQpKTtcbiAgICBuZXh0LnNlYXJjaFBhcmFtcy5zZXQoXCJhcmVhQ29uc2VydmF0aW9uXCIsIFN0cmluZyh1bmlmb3Jtcy5hcmVhQ29uc2VydmF0aW9uKSk7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgW1xuICAgICAgXCJwb2xhcml0eU1vZGVcIixcbiAgICAgIFwicG9sYXJpdHlUdXJuUmF0ZVwiLFxuICAgICAgXCJyZWFyVHVybm92ZXJcIixcbiAgICAgIFwidHVybm92ZXJBZ2VcIixcbiAgICAgIFwidGV0aGVyVHVybm92ZXJcIixcbiAgICAgIFwidGV0aGVyT25SYXRlXCIsXG4gICAgICBcInRldGhlck9mZlJhdGVcIixcbiAgICAgIFwidGV0aGVyUmVjb3ZlcnlTdGVwc1wiLFxuICAgICAgXCJtb3RvclJlYXJCaWFzXCIsXG4gICAgICBcImZyb250QWxpZ25tZW50XCIsXG4gICAgICBcInRldGhlckxvYWRPZmZcIixcbiAgICAgIFwiY29sb3VyQWdlXCIsXG4gICAgXSBhcyBjb25zdClcbiAgICAgIG5leHQuc2VhcmNoUGFyYW1zLnNldChrZXksIFN0cmluZyh1bmlmb3Jtc1trZXldKSk7XG4gICAgYW5jaG9yLmhyZWYgPSBuZXh0LnRvU3RyaW5nKCk7XG4gICAgY29uc3QgYWN0aXZlID1cbiAgICAgIE51bWJlcihuZXh0LnNlYXJjaFBhcmFtcy5nZXQoXCJteW9zaW5TdHJlbmd0aFwiKSA/PyAwKSA9PT0gdW5pZm9ybXMubXlvc2luU3RyZW5ndGggJiZcbiAgICAgIE51bWJlcihuZXh0LnNlYXJjaFBhcmFtcy5nZXQoXCJtZW1icmFuZUNvdXBsaW5nXCIpID8/IDApID09PSB1bmlmb3Jtcy5tZW1icmFuZUNvdXBsaW5nICYmXG4gICAgICBOdW1iZXIobmV4dC5zZWFyY2hQYXJhbXMuZ2V0KFwibWVtYnJhbmVTdGlmZm5lc3NcIikgPz8gMykgPT09IHVuaWZvcm1zLm1lbWJyYW5lU3RpZmZuZXNzO1xuICAgIGFuY2hvci5zZXRBdHRyaWJ1dGUoXCJhcmlhLWN1cnJlbnRcIiwgU3RyaW5nKGFjdGl2ZSkpO1xuICB9XG5cbiAgLy8gR1VJIGZvciBjb250cm9scyBmb3IgZGVza3RvcCBvbmx5XG4gIGlmICghaXNNb2JpbGVEZXZpY2UpIHtcbiAgICBsZXQgZ3VpID0gbmV3IEdVSSh7IGNvbnRhaW5lcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJhZHZhbmNlZC1jb250cm9sc1wiKSEgfSk7XG5cbiAgICBjb25zdCBtZWNoYW5pY3MgPSBndWkuYWRkRm9sZGVyKFwiQWN0b215b3NpbiBoeXBvdGhlc2lzXCIpO1xuICAgIGNvbnN0IHJlbmV3YWwgPSBndWkuYWRkRm9sZGVyKFwiUG9sYXJpdHkgYW5kIHJlbmV3YWxcIik7XG4gICAgcmVuZXdhbC5hZGQodW5pZm9ybXMsIFwicG9sYXJpdHlNb2RlXCIsIHsgbWF0ZXJpYWxQb2xlOiAwLCBwZXJzaXN0ZW50RGlyZWN0aW9uOiAxIH0pLm5hbWUoXCJQb2xhcml0eSBmcmFtZVwiKTtcbiAgICByZW5ld2FsLmFkZCh1bmlmb3JtcywgXCJwb2xhcml0eVR1cm5SYXRlXCIsIDAuMDAxLCAwLjEsIDAuMDAxKS5uYW1lKFwiVHVybmluZyAvIHN0ZXBcIik7XG4gICAgcmVuZXdhbC5hZGQodW5pZm9ybXMsIFwicmVhclR1cm5vdmVyXCIsIDAsIDAuMSwgMC4wMDUpLm5hbWUoXCJBZ2VkIHJlYXIgY2xlYXJhbmNlXCIpO1xuICAgIHJlbmV3YWwuYWRkKHVuaWZvcm1zLCBcInR1cm5vdmVyQWdlXCIsIDEwMCwgMjAwMCwgNTApLm5hbWUoXCJBY3RpbiBtYXR1cmF0aW9uIHN0ZXBzXCIpO1xuICAgIHJlbmV3YWwuYWRkKHVuaWZvcm1zLCBcIm1vdG9yUmVhckJpYXNcIiwgMCwgMSwgMC4wNSkubmFtZShcIk1hdHVyZS1yZWFyIG1vdG9yIGJpYXNcIik7XG4gICAgcmVuZXdhbC5hZGQodW5pZm9ybXMsIFwiZnJvbnRBbGlnbm1lbnRcIiwgMCwgMSwgMC4wNSkubmFtZShcIkZyb250IGZpbGFtZW50IGFsaWdubWVudFwiKTtcbiAgICByZW5ld2FsLmFkZCh1bmlmb3JtcywgXCJjb2xvdXJBZ2VcIiwgeyBhc3NlbWJseVJlY2VuY3k6IDAsIGJlYWRBZ2U6IDEgfSkubmFtZShcIkFjdGluIGNvbG91cnNcIik7XG4gICAgcmVuZXdhbC5hZGQodW5pZm9ybXMsIFwidGV0aGVyVHVybm92ZXJcIiwgeyBpbW1lZGlhdGVSZWJpbmRpbmc6IDAsIGZpbml0ZUJpbmRpbmc6IDEgfSkubmFtZShcIlRldGhlciBraW5ldGljc1wiKTtcbiAgICByZW5ld2FsLmFkZCh1bmlmb3JtcywgXCJ0ZXRoZXJPblJhdGVcIiwgMC4wMDEsIDAuMSwgMC4wMDEpLm5hbWUoXCJUZXRoZXIgYmluZGluZyAvIHN0ZXBcIik7XG4gICAgcmVuZXdhbC5hZGQodW5pZm9ybXMsIFwidGV0aGVyT2ZmUmF0ZVwiLCAwLCAwLjAyLCAwLjAwMSkubmFtZShcIlRldGhlciByZWxlYXNlIC8gc3RlcFwiKTtcbiAgICByZW5ld2FsLmFkZCh1bmlmb3JtcywgXCJ0ZXRoZXJSZWNvdmVyeVN0ZXBzXCIsIDAsIDMwMCwgMTApLm5hbWUoXCJUZXRoZXIgdW5ib3VuZCBkd2VsbFwiKTtcbiAgICBtZWNoYW5pY3MuYWRkKHVuaWZvcm1zLCBcIm15b3NpblN0cmVuZ3RoXCIsIDAsIDAuMiwgMC4wMDUpLm5hbWUoXCJNb3RvciBjb250cmFjdGlsaXR5XCIpLmxpc3RlbigpO1xuICAgIG1lY2hhbmljcy5hZGQodW5pZm9ybXMsIFwibXlvc2luU3BlZWRcIiwgMCwgMC4xLCAwLjAwNSkubmFtZShcIkxpbmsgc2hvcnRlbmluZyAvIHN0ZXBcIik7XG4gICAgbWVjaGFuaWNzLmFkZCh1bmlmb3JtcywgXCJtZW1icmFuZUNvdXBsaW5nXCIsIDAsIDAuMiwgMC4wMDUpLm5hbWUoXCJNZW1icmFuZSB0ZXRoZXJzXCIpLmxpc3RlbigpO1xuICAgIG1lY2hhbmljcy5hZGQodW5pZm9ybXMsIFwic3Vic3RyYXRlRHJhZ1wiLCAwLCAyMCwgMC41KS5uYW1lKFwiRnJvbnQgY2x1dGNoIGRyYWdcIik7XG4gICAgbWVjaGFuaWNzLmFkZCh1bmlmb3JtcywgXCJjb3J0ZXhQb2x5bWVyaXphdGlvblwiLCAwLCAwLjEsIDAuMDA1KS5uYW1lKFwiQmFzYWwgY29ydGV4IGFzc2VtYmx5XCIpO1xuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwibW9ub21lck9wYWNpdHlcIiwgMCwgMSwgMC4wNSkubmFtZShcIk1vbm9tZXIgdmlzaWJpbGl0eVwiKTtcblxuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwiY29tcHV0ZVN0ZXBzUGVyRnJhbWVcIikubWluKDEpLm1heCg3NSkuc3RlcCgxKS5uYW1lKFwiTWF4IHN0ZXBzIC8gZnJhbWVcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJ0YXJnZXRGUFNcIikubWluKDEpLm1heCgxMjApLnN0ZXAoMSkubmFtZShcIlRhcmdldCBGUFNcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJzdGlmZm5lc3NcIikubWluKDAuMCkubWF4KDIuMCkubmFtZShcIlN0aWZmbmVzc1wiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcImZvb2ROZWFyYnlUaHJlc2hvbGRcIikubWluKDAuMDAwMDAwMSkubWF4KDEuMCkubmFtZShcIkZvb2QgTmVhcmJ5IFRocmVzaG9sZFwiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcImRpc2Nvbm5lY3Rpb25Qcm9iYWJpbGl0eVwiKS5taW4oMCkubWF4KDAuOTk5KS5uYW1lKFwiRGlzY29ubmVjdGlvbiBwcm9iYWJpbGl0eVwiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcInN0ZXJpY1NhbXBsaW5nUmFuZ2VcIikubWluKDEpLm1heCg1MCkuc3RlcCgxKS5uYW1lKFwiU3RlcmljIFNhbXBsaW5nIFJhbmdlXCIpO1xuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwiYWN0aW5Db2hlc2lvblJhbmdlXCIpLm1pbigxKS5tYXgoMTAwKS5zdGVwKDEpLm5hbWUoXCJBY3RpbiBDb2hlc2lvbiBSYW5nZVwiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcImJpbmRQcm9iXCIpLm1pbigwLjApLm1heCgwLjEpLnN0ZXAoMC4wMDAxKS5uYW1lKFwiQmluZCBQcm9iYWJpbGl0eVwiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcImFjdGluU3RlcmljRm9yY2VcIikubWluKDAuMCkubWF4KDEuMCkubmFtZShcIkFjdGluIFN0ZXJpYyBGb3JjZVwiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcImFjdGluQmVuZFN0aWZmbmVzc1wiKS5taW4oMC4wKS5tYXgoNC4wKS5uYW1lKFwiQWN0aW4gQmVuZCBTdGlmZm5lc3NcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJhY3RpbkNvc3NlcmF0SXRlcmF0aW9uc1wiKS5taW4oMCkubWF4KDE2KS5zdGVwKDEpLm5hbWUoXCJBY3RpbiBDb3NzZXJhdCBJdGVyYXRpb25zXCIpO1xuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwic3RlcmljU2VsZk5laWdoYm9yc1wiKS5taW4oMCkubWF4KDEyKS5zdGVwKDEpLm5hbWUoXCJTdGVyaWMgU2VsZiBOZWlnaGJvcnNcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJlcXVpbGlicml1bUxpbmVEaXN0YW5jZVwiKS5taW4oMC4wMSkubWF4KDYuMCkubmFtZShcIkVxdWlsaWJyaXVtIExpbmUgRGlzdGFuY2VcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJwb2x5bWVyUmVwdWxzaW9uXCIpLm1pbigwLjApLm1heCgxLjApLm5hbWUoXCJQb2x5bWVyIFJlcHVsc2lvblwiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcIm1vbm9tZXJNZW1icmFuZVJlcHVsc2lvblwiKS5taW4oMC4wKS5tYXgoMi4wKS5uYW1lKFwiTW9ub21lci1NZW1icmFuZSBSZXB1bHNpb25cIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJiaW5kTGVuZ3RoRmxvb3JcIikubWluKDEpLm1heCg2NCkuc3RlcCgxKS5uYW1lKFwiQmluZCBMZW5ndGggRmxvb3JcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJiaW5kTGVuZ3RoU2F0dXJhdGlvblwiKS5taW4oMSkubWF4KDY0KS5zdGVwKDEpLm5hbWUoXCJCaW5kIExlbmd0aCBTYXR1cmF0aW9uXCIpO1xuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwibW92ZW1lbnRNb2RlXCIpLm9wdGlvbnMoeyBJZGxlOiAwLCBcIk1vdmUgRWFzdFwiOiAxIH0pLm5hbWUoXCJNb3ZlbWVudCBNb2RlXCIpO1xuICAgIC8vIHRoZSBvdGhlciBtZW1icmFuZSBzZXR0aW5ncyBhcmUgdHVuZWQgYW5kIHJhcmVseSB0b3VjaGVkOyB0aGV5IGNhbiBzdGlsbCBiZSBzZXQgZnJvbSB0aGUgVVJMLCBlLmcuID9tZW1icmFuZUZsb3c9MC4zXG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJtZW1icmFuZVN0aWZmbmVzc1wiKS5taW4oMC4wKS5tYXgoMTAwLjApLm5hbWUoXCJNZW1icmFuZSBTdGlmZm5lc3NcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJtZW1icmFuZVNtb290aGluZ1wiKS5taW4oMC4wKS5tYXgoMC41KS5uYW1lKFwiTWVtYnJhbmUgU21vb3RoaW5nXCIpO1xuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwicG9seW1lcml6YXRpb25QYXRjaFNpemVcIikubWluKDAuMCkubWF4KDAuMikubmFtZShcIlBvbHltZXJpemF0aW9uIFBhdGNoIFNpemVcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJwb2x5bWVyaXphdGlvbkZpZWxkRGVjYXlcIikubWluKDAuOCkubWF4KDAuOTk5KS5zdGVwKDAuMDAxKS5uYW1lKFwiUG9seW1lcml6YXRpb24gRmllbGQgRGVjYXlcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJsYW1lbGxpcG9kaXVtU3RyZW5ndGhcIikubWluKDAuMCkubWF4KDIuMCkubmFtZShcIkxhbWVsbGlwb2RpdW0gU3RyZW5ndGhcIikubGlzdGVuKCk7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJsYW1lbGxpcG9kaXVtV2lkdGhcIikubWluKDAuMCkubWF4KDAuNSkubmFtZShcIkxhbWVsbGlwb2RpdW0gV2lkdGhcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJsYW1lbGxpcG9kaXVtRmllbGREZWNheVwiKS5taW4oMC44KS5tYXgoMC45OTkpLnN0ZXAoMC4wMDEpLm5hbWUoXCJMYW1lbGxpcG9kaXVtIEZpZWxkIERlY2F5XCIpO1xuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwiYnJhbmNoUHJvYmFiaWxpdHlcIikubWluKDAuMCkubWF4KDAuMikuc3RlcCgwLjAwMSkubmFtZShcIkJyYW5jaCBQcm9iYWJpbGl0eVwiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcImRlYnJhbmNoUHJvYmFiaWxpdHlcIikubWluKDAuMCkubWF4KDAuMDEpLnN0ZXAoMC4wMDAxKS5uYW1lKFwiRGVicmFuY2ggUHJvYmFiaWxpdHlcIik7XG4gICAgZ3VpLmFkZCh1bmlmb3JtcywgXCJzcHJvdXRDb3VudFwiKS5taW4oMCkubWF4KE1BWF9TUFJPVVRfU0lURVMpLnN0ZXAoMSkubmFtZShcIlNwcm91dCBTaXRlc1wiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcInNwcm91dFdpZHRoXCIpLm1pbigxKS5tYXgoMTYpLnN0ZXAoMSkubmFtZShcIlNwcm91dCBXaWR0aCAobm9kZXMpXCIpO1xuICAgIGd1aS5hZGQodW5pZm9ybXMsIFwic3Byb3V0RnJvbnRCaWFzXCIpLm1pbigwLjApLm1heCgxLjApLm5hbWUoXCJTcHJvdXQgRnJvbnQgQmlhc1wiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcInNwcm91dE9uU3RlcHNcIikubWluKDEwMCkubWF4KDIwMDAwKS5zdGVwKDEwMCkubmFtZShcIlNwcm91dCBPbiBTdGVwc1wiKTtcbiAgICBndWkuYWRkKHVuaWZvcm1zLCBcInNwcm91dE9mZlN0ZXBzXCIpLm1pbigxMDApLm1heCgyMDAwMCkuc3RlcCgxMDApLm5hbWUoXCJTcHJvdXQgT2ZmIFN0ZXBzXCIpO1xuICAgIGd1aS5hZGQoeyBleGVjdXRlRnVuY3Rpb246ICgpID0+IGxvY2F0aW9uLnJlbG9hZCgpIH0sIFwiZXhlY3V0ZUZ1bmN0aW9uXCIpLm5hbWUoXCJSZXNldCBzZWVkIGFuZCBmaWVsZHNcIik7XG4gICAgZ3VpXG4gICAgICAuYWRkKFxuICAgICAgICB7XG4gICAgICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgICAgIHNldFBhdXNlZCghcGF1c2VkKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgICBcInBhdXNlXCJcbiAgICAgIClcbiAgICAgIC5uYW1lKFwiUGF1c2UgLyByZXN1bWVcIik7XG4gICAgZ3VpLm9uQ2hhbmdlKCgpID0+IHtcbiAgICAgIGNvbnRyb2xzRGlydHkgPSB0cnVlO1xuICAgICAgbGl2ZVBlcmZvcm1hbmNlLmlucHV0KCk7XG4gICAgICBkaXNwbGF5Q3VlKCk7XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBbXCJsYW1lbGxpcG9kaXVtU3RyZW5ndGhcIiwgXCJteW9zaW5TdHJlbmd0aFwiLCBcIm1lbWJyYW5lQ291cGxpbmdcIl0gYXMgY29uc3QpIHtcbiAgICAgICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBsaXZlLSR7a2V5fWApIGFzIEhUTUxJbnB1dEVsZW1lbnQpLnZhbHVlID0gU3RyaW5nKHVuaWZvcm1zW2tleV0pO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdmFsdWUtJHtrZXl9YCkhLnRleHRDb250ZW50ID0gdW5pZm9ybXNba2V5XS50b0ZpeGVkKGtleSA9PT0gXCJsYW1lbGxpcG9kaXVtU3RyZW5ndGhcIiA/IDIgOiAzKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBndWkuY2xvc2UoKTtcbiAgfVxuXG4gIGxldCBsYXN0RnJhbWVUaW1lID0gMDtcbiAgc2V0UGF1c2VkKHBhdXNlZCk7XG4gIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwiZGVtby1ub3RpY2VcIikhLmhpZGRlbiA9IHRydWU7XG4gIGxldCBmcmFtZVBlbmRpbmcgPSBmYWxzZTtcbiAgY29uc3QgZ2V0RnJhbWVJbnRlcnZhbCA9ICgpID0+IDEwMDAgLyB1bmlmb3Jtcy50YXJnZXRGUFM7IC8vIENvbnZlcnQgRlBTIHRvIG1pbGxpc2Vjb25kc1xuXG4gIGZ1bmN0aW9uIGZyYW1lKGN1cnJlbnRUaW1lOiBudW1iZXIpIHtcbiAgICBpZiAoIXBhdXNlZCAmJiAhcmVjb3ZlcnkuYWN0aXZlICYmICFmcmFtZVBlbmRpbmcgJiYgIW1hbnVhbEFkdmFuY2VQZW5kaW5nICYmIGN1cnJlbnRUaW1lIC0gbGFzdEZyYW1lVGltZSA+PSBnZXRGcmFtZUludGVydmFsKCkgLSAwLjUpIHtcbiAgICAgIGZyYW1lUGVuZGluZyA9IHRydWU7XG4gICAgICBjb25zdCBzdGFydCA9IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgICAgICBpbnB1dCA9IGxpdmVQZXJmb3JtYW5jZS5pbnB1dFNuYXBzaG90KCk7XG4gICAgICBjb25zdCBzdGVwcyA9IHVuaWZvcm1zLmFkYXB0aXZlRnJhbWVzID8gZnJhbWVCdWRnZXQuY2hvb3NlKHVuaWZvcm1zLmNvbXB1dGVTdGVwc1BlckZyYW1lLCB1bmlmb3Jtcy50YXJnZXRGUFMpIDogdW5pZm9ybXMuY29tcHV0ZVN0ZXBzUGVyRnJhbWU7XG4gICAgICBsZXQgZW5jb2RlZEF0ID0gc3RhcnQ7XG4gICAgICB0aW1lc3RlcChzdGVwcylcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIGVuY29kZWRBdCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgICAgIHJldHVybiBkZXZpY2UucXVldWUub25TdWJtaXR0ZWRXb3JrRG9uZSgpO1xuICAgICAgICB9KVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgY29uc3QgZG9uZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgICAgIGZyYW1lQnVkZ2V0Lm9ic2VydmUoc3RlcHMsIGRvbmUgLSBzdGFydCwgZW5jb2RlZEF0IC0gc3RhcnQpO1xuICAgICAgICAgIGxpdmVQZXJmb3JtYW5jZS5mcmFtZSh7IGF0OiBkb25lLCBzdGVwcywgZW5jb2RlTXM6IGVuY29kZWRBdCAtIHN0YXJ0LCBxdWV1ZVRhaWxNczogZG9uZSAtIGVuY29kZWRBdCwgdG90YWxNczogZG9uZSAtIHN0YXJ0IH0sIGlucHV0KTtcbiAgICAgICAgICBjb25zdCBwZXJmID0gbGl2ZVBlcmZvcm1hbmNlLnNuYXBzaG90KCk7XG4gICAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJmcHNDb3VudGVyXCIpIS50ZXh0Q29udGVudCA9IHBhdXNlZFxuICAgICAgICAgICAgPyBgUGF1c2VkIMK3IHN0ZXAgJHtmcmFtZU5yfWBcbiAgICAgICAgICAgIDogYCR7cGVyZi5yZW5kZXJGUFMudG9GaXhlZCgwKX0gRlBTIMK3ICR7cGVyZi5zdGVwc1BlclNlY29uZC50b0ZpeGVkKDApfSBzdGVwcy9zIMK3ICR7c3RlcHN9IHN0ZXAke3N0ZXBzID09PSAxID8gXCJcIiA6IFwic1wifS9mcmFtZWA7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaChzdG9wU2ltdWxhdGlvbilcbiAgICAgICAgLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgIGZyYW1lUGVuZGluZyA9IGZhbHNlO1xuICAgICAgICB9KTtcbiAgICAgIGxhc3RGcmFtZVRpbWUgPSBjdXJyZW50VGltZTtcbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfVxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuICByZXR1cm47XG59XG5cbmluZGV4KCkuY2F0Y2goKGVycm9yKSA9PiB7XG4gIGNvbnN0IHN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKFwibWVjaGFuaWNhbC1zdGF0dXNcIik7XG4gIGlmIChzdGF0dXMpIHN0YXR1cy50ZXh0Q29udGVudCA9IGBVbmFibGUgdG8gc3RhcnQgV2ViR1BVOiAke1N0cmluZyhlcnJvcil9YDtcbiAgY29uc3Qgbm90aWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoXCJkZW1vLW5vdGljZVwiKTtcbiAgaWYgKG5vdGljZSkge1xuICAgIG5vdGljZS5oaWRkZW4gPSBmYWxzZTtcbiAgICBub3RpY2UudGV4dENvbnRlbnQgPSBgVW5hYmxlIHRvIHN0YXJ0IFdlYkdQVTogJHtTdHJpbmcoZXJyb3IpfWA7XG4gIH1cbiAgY29uc29sZS5lcnJvcihlcnJvcik7XG59KTtcbiIsIi8vIEV4ZWN1dGVkIG9ubHkgd2l0aCA/bWVjaGFuaWNzVGVzdD0xLiBUZXN0cyB0aGUgYWN0dWFsIFdHU0wgcGlwZWxpbmVzIG9uIHR3b1xuLy8gZXhwbGljaXQgdHdvLWJlYWQgZmlsYW1lbnRzIGFuZCBvbmUgbWVtYnJhbmUgYXR0YWNobWVudCwgbm90IGEgQ1BVIHN1cnJvZ2F0ZS5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiB0ZXN0TWVjaGFuaWNzKFxuICBkZXZpY2U6IEdQVURldmljZSxcbiAgYnVmZmVyczogeyBhY3RpbjogR1BVQnVmZmVyOyBtZW1icmFuZTogR1BVQnVmZmVyOyBsaW5rczogR1BVQnVmZmVyOyBmb3JjZXM6IEdQVUJ1ZmZlciB9LFxuICBjb3VudHM6IHsgYWN0aW46IG51bWJlcjsgbWVtYnJhbmU6IG51bWJlciB9LFxuICBkaXNwYXRjaDogKCkgPT4gdm9pZCxcbiAgY29uZmlndXJlOiAoc3RyZW5ndGg6IG51bWJlciwgY291cGxpbmc6IG51bWJlciwgZHJhZzogbnVtYmVyKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgcmVzdWx0czogeyBuYW1lOiBzdHJpbmc7IHBhc3NlZDogYm9vbGVhbiB9W10gPSBbXTtcbiAgY29uc3QgYXNzZXJ0ID0gKG5hbWU6IHN0cmluZywgb2s6IGJvb2xlYW4pID0+IHtcbiAgICByZXN1bHRzLnB1c2goeyBuYW1lLCBwYXNzZWQ6IG9rIH0pO1xuICAgIGlmICghb2spIHRocm93IG5ldyBFcnJvcihgTWVjaGFuaWNhbCBmaXh0dXJlIGZhaWxlZDogJHtuYW1lfWApO1xuICB9O1xuICBjb25zdCByZWFkID0gYXN5bmMgKGJ1ZmZlcjogR1BVQnVmZmVyKSA9PiB7XG4gICAgY29uc3QgY29weSA9IGRldmljZS5jcmVhdGVCdWZmZXIoeyBzaXplOiBidWZmZXIuc2l6ZSwgdXNhZ2U6IEdQVUJ1ZmZlclVzYWdlLk1BUF9SRUFEIHwgR1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1QgfSk7XG4gICAgY29uc3QgZW5jb2RlciA9IGRldmljZS5jcmVhdGVDb21tYW5kRW5jb2RlcigpO1xuICAgIGVuY29kZXIuY29weUJ1ZmZlclRvQnVmZmVyKGJ1ZmZlciwgMCwgY29weSwgMCwgYnVmZmVyLnNpemUpO1xuICAgIGRldmljZS5xdWV1ZS5zdWJtaXQoW2VuY29kZXIuZmluaXNoKCldKTtcbiAgICBhd2FpdCBjb3B5Lm1hcEFzeW5jKEdQVU1hcE1vZGUuUkVBRCk7XG4gICAgY29uc3QgZGF0YSA9IGNvcHkuZ2V0TWFwcGVkUmFuZ2UoKS5zbGljZSgwKTtcbiAgICBjb3B5LnVubWFwKCk7XG4gICAgY29weS5kZXN0cm95KCk7XG4gICAgcmV0dXJuIGRhdGE7XG4gIH07XG4gIGNvbnN0IGZpeHR1cmUgPSBhc3luYyAoc3RyZW5ndGg6IG51bWJlciwgY291cGxpbmc6IG51bWJlciwgZHJhZyA9IDAsIGRldGFjaGVkID0gZmFsc2UpID0+IHtcbiAgICBjb25zdCBhY3RpbiA9IG5ldyBBcnJheUJ1ZmZlcihidWZmZXJzLmFjdGluLnNpemUpO1xuICAgIGNvbnN0IGEgPSBuZXcgVWludDMyQXJyYXkoYWN0aW4pLFxuICAgICAgYWYgPSBuZXcgRmxvYXQzMkFycmF5KGFjdGluKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50cy5hY3RpbjsgaSsrKSB7XG4gICAgICBhW2kgKiAxMF0gPSBhW2kgKiAxMCArIDZdID0gYVtpICogMTAgKyA3XSA9IGk7XG4gICAgICBhZltpICogMTAgKyAyXSA9IGFmW2kgKiAxMCArIDNdID0gNTAwO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgYWZbaSAqIDEwICsgMl0gPSBbMTAsIDEyLCAyMCwgMThdW2ldO1xuICAgICAgYWZbaSAqIDEwICsgM10gPSAxMDtcbiAgICAgIGFmW2kgKiAxMCArIDRdID0gaSA8IDIgPyAxIDogLTE7XG4gICAgICBhW2kgKiAxMCArIDZdID0gaSA8IDIgPyAwIDogMjtcbiAgICAgIGFbaSAqIDEwICsgN10gPSBpIDwgMiA/IDEgOiAzO1xuICAgIH1cbiAgICBjb25zdCBtZW0gPSBuZXcgQXJyYXlCdWZmZXIoYnVmZmVycy5tZW1icmFuZS5zaXplKTtcbiAgICBjb25zdCBtZiA9IG5ldyBGbG9hdDMyQXJyYXkobWVtKSxcbiAgICAgIG11ID0gbmV3IFVpbnQzMkFycmF5KG1lbSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudHMubWVtYnJhbmU7IGkrKykge1xuICAgICAgbXVbaSAqIDEwXSA9IGk7XG4gICAgICBtdVtpICogMTAgKyA2XSA9IChpICsgMSkgJSBjb3VudHMubWVtYnJhbmU7XG4gICAgICBtdVtpICogMTAgKyA3XSA9IChpICsgY291bnRzLm1lbWJyYW5lIC0gMSkgJSBjb3VudHMubWVtYnJhbmU7XG4gICAgICBtZltpICogMTAgKyAyXSA9IDEwMDA7XG4gICAgICBtZltpICogMTAgKyAzXSA9IDEwMDA7XG4gICAgfVxuICAgIG1mWzJdID0gMjU7XG4gICAgbWZbM10gPSAxMDtcbiAgICBtZlsoY291bnRzLm1lbWJyYW5lIC8gMikgKiAxMCArIDJdID0gMDtcbiAgICBtZlsoY291bnRzLm1lbWJyYW5lIC8gMikgKiAxMCArIDNdID0gMTA7XG4gICAgY29uc3QgbGlua3MgPSBuZXcgQXJyYXlCdWZmZXIoYnVmZmVycy5saW5rcy5zaXplKTtcbiAgICBjb25zdCBsdSA9IG5ldyBVaW50MzJBcnJheShsaW5rcyksXG4gICAgICBsZiA9IG5ldyBGbG9hdDMyQXJyYXkobGlua3MpO1xuICAgIGx1LnNldChbMSwgMywgMCwgMSwgMSwgMCwgMywgMl0sIDApO1xuICAgIGxmWzJdID0gNTtcbiAgICBsdS5zZXQoWzMsIDAsIDAsIDEsIDMsIDIsIDAsIDBdLCAyNTYgKiA4KTtcbiAgICBsZlsyNTYgKiA4ICsgMl0gPSAxO1xuICAgIGlmIChkZXRhY2hlZCkge1xuICAgICAgYVs2XSA9IGFbN10gPSAwO1xuICAgICAgYVsyNl0gPSBhWzI3XSA9IDI7XG4gICAgfVxuICAgIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihidWZmZXJzLmFjdGluLCAwLCBhY3Rpbik7XG4gICAgZGV2aWNlLnF1ZXVlLndyaXRlQnVmZmVyKGJ1ZmZlcnMubWVtYnJhbmUsIDAsIG1lbSk7XG4gICAgZGV2aWNlLnF1ZXVlLndyaXRlQnVmZmVyKGJ1ZmZlcnMubGlua3MsIDAsIGxpbmtzKTtcbiAgICBjb25maWd1cmUoc3RyZW5ndGgsIGNvdXBsaW5nLCBkcmFnKTtcbiAgICBkaXNwYXRjaCgpO1xuICAgIGF3YWl0IGRldmljZS5xdWV1ZS5vblN1Ym1pdHRlZFdvcmtEb25lKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGZvcmNlczogbmV3IEludDMyQXJyYXkoYXdhaXQgcmVhZChidWZmZXJzLmZvcmNlcykpLnN1YmFycmF5KDAsIDIgKiAoY291bnRzLmFjdGluICsgY291bnRzLm1lbWJyYW5lKSksXG4gICAgICBhY3RpbjogbmV3IEZsb2F0MzJBcnJheShhd2FpdCByZWFkKGJ1ZmZlcnMuYWN0aW4pKSxcbiAgICAgIG1lbWJyYW5lOiBuZXcgRmxvYXQzMkFycmF5KGF3YWl0IHJlYWQoYnVmZmVycy5tZW1icmFuZSkpLFxuICAgIH07XG4gIH07XG4gIGxldCBzdGF0ZSA9IGF3YWl0IGZpeHR1cmUoMCwgMCk7XG4gIGFzc2VydChcIm9mZiBpcyBtZWNoYW5pY2FsbHkgaW5lcnRcIiwgc3RhdGUuZm9yY2VzLmV2ZXJ5KCh4KSA9PiB4ID09PSAwKSAmJiBzdGF0ZS5hY3RpblsyXSA9PT0gMTAgJiYgc3RhdGUubWVtYnJhbmVbMl0gPT09IDI1KTtcbiAgc3RhdGUgPSBhd2FpdCBmaXh0dXJlKDAuMDUsIDApO1xuICBhc3NlcnQoXCJtb3RvciBjb250cmFjdHMgb3Bwb3NlZCBmaWxhbWVudHNcIiwgc3RhdGUuYWN0aW5bMl0gPiAxMCAmJiBzdGF0ZS5hY3RpblsyMl0gPCAyMCk7XG4gIGFzc2VydChcIm1vdG9yIHdpdGhvdXQgdGV0aGVyIGRvZXMgbm90IG1vdmUgbWVtYnJhbmVcIiwgc3RhdGUubWVtYnJhbmVbMl0gPT09IDI1KTtcbiAgYXNzZXJ0KFwibW90b3IgZm9yY2VzIGFyZSByZWNpcHJvY2FsXCIsIHN0YXRlLmZvcmNlc1swXSA9PT0gLXN0YXRlLmZvcmNlc1s0XSAmJiBzdGF0ZS5mb3JjZXNbMF0gPiAwKTtcbiAgc3RhdGUgPSBhd2FpdCBmaXh0dXJlKDAsIDAuMDUpO1xuICBhc3NlcnQoXCJ0ZXRoZXIgcHVsbHMgbWVtYnJhbmUgdG93YXJkIGZpbGFtZW50XCIsIHN0YXRlLm1lbWJyYW5lWzJdIDwgMjUgJiYgc3RhdGUuYWN0aW5bMjJdID4gMjApO1xuICBhc3NlcnQoXCJ0ZXRoZXIgcmVhY3Rpb24gYWN0cyBvbiBhY3RpblwiLCBzdGF0ZS5mb3JjZXNbNF0gPT09IC1zdGF0ZS5mb3JjZXNbY291bnRzLmFjdGluICogMl0pO1xuICBzdGF0ZSA9IGF3YWl0IGZpeHR1cmUoMC4wNSwgMC4wNSk7XG4gIGxldCBmeCA9IDAsXG4gICAgZnkgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXRlLmZvcmNlcy5sZW5ndGg7IGkgKz0gMikge1xuICAgIGZ4ICs9IHN0YXRlLmZvcmNlc1tpXTtcbiAgICBmeSArPSBzdGF0ZS5mb3JjZXNbaSArIDFdO1xuICB9XG4gIGFzc2VydChcImNvbWJpbmVkIGludGVybmFsIGZvcmNlIHN1bXMgdG8gemVyb1wiLCBmeCA9PT0gMCAmJiBmeSA9PT0gMCk7XG4gIGNvbnN0IGZyZWVEaXNwbGFjZW1lbnQgPSBzdGF0ZS5hY3RpblsyXSAtIDEwO1xuICBzdGF0ZSA9IGF3YWl0IGZpeHR1cmUoMC4wNSwgMC4wNSwgNCk7XG4gIGFzc2VydChcImNsdXRjaCByZWR1Y2VzIG1vdGlvbiB3aXRob3V0IGNoYW5naW5nIGdlbmVyYXRlZCBmb3JjZVwiLCBzdGF0ZS5hY3RpblsyXSAtIDEwIDwgZnJlZURpc3BsYWNlbWVudCAmJiBzdGF0ZS5mb3JjZXNbMF0gPiAwKTtcbiAgc3RhdGUgPSBhd2FpdCBmaXh0dXJlKDAuMDUsIDAuMDUsIDAsIHRydWUpO1xuICBhc3NlcnQoXG4gICAgXCJkZXBvbHltZXJpemVkIGVuZHBvaW50cyByZWxlYXNlIG1vdG9yIGFuZCB0ZXRoZXJcIixcbiAgICBzdGF0ZS5mb3JjZXMuZXZlcnkoKHgpID0+IHggPT09IDApXG4gICk7XG4gIHJldHVybiByZXN1bHRzO1xufVxuIiwiLy8gQ29uc2VydmF0aXZlIHktYmFuZCBlZGdlIGluZGV4LiBQcmVkaWNhdGVzIHJlbWFpbiBleGFjdDsgbG9uZyBlZGdlcyBhcmVcbi8vIHJldGFpbmVkIGluIGEgZ2xvYmFsIGxpc3QgYW5kIGxvbmcgYm9uZCBxdWVyaWVzIGZhbGwgYmFjayB0byBhbGwgZWRnZXMuXG4vLyBObyBib3VuZGFyeS9jb2xsaXNpb24gaXMgZGlzY2FyZGVkIHRvIGltcHJvdmUgZGlhZ25vc3RpYyBsYXRlbmN5LlxuLy8gV2l0aCBgbGlua3M6IHRydWVgIGFkamFjZW5jeSBjb21lcyBmcm9tIHRoZSBtZW1icmFuZSBgdGFpbGAgbGlua3MgKHdvcmQgNilcbi8vIGluc3RlYWQgb2YgaW5kZXggb3JkZXIsIHNvIGZ1c2lvbi9zY2lzc2lvbiBjYW4gcmUtbGluayB0aGUgc2FtZSBidWZmZXIgaW50b1xuLy8gc2V2ZXJhbCBjbG9zZWQgbG9vcHMuIERlZ2VuZXJhdGUgc2VsZi1saW5rcyBhbmQgbGlua3Mgd2l0aG91dCBhIGRlc3RpbmF0aW9uXG4vLyB2ZXJ0ZXggY2Fycnkgbm8gZWRnZSBhbmQgYXJlIHNraXBwZWQ7IGV2ZXJ5IGVkZ2UgdGhhdCBleGlzdHMgaXMgaW5kZXhlZC5cbmNvbnN0IEJBTkQgPSA0O1xuY29uc3QgVEFJTF9XT1JEID0gNjsgLy8gc2VnbWVudCB3b3JkIDYgaG9sZHMgYHRhaWxgOiB0aGUgbmV4dCB2ZXJ0ZXggYWxvbmcgdGhlIHJpbmdcbmNvbnN0IEhFQURfV09SRCA9IDc7IC8vIHNlZ21lbnQgd29yZCA3IGhvbGRzIGBoZWFkYDogdGhlIHByZXZpb3VzIHZlcnRleCBhbG9uZyB0aGUgcmluZ1xudHlwZSBFZGdlID0geyB4OiBudW1iZXI7IHk6IG51bWJlcjsgZHg6IG51bWJlcjsgZHk6IG51bWJlcjsgbHg6IG51bWJlcjsgaHg6IG51bWJlcjsgbHk6IG51bWJlcjsgaHk6IG51bWJlciB9O1xuZXhwb3J0IHR5cGUgRWRnZU9wdGlvbnMgPSB7IGxpbmtzPzogYm9vbGVhbiB9O1xuXG5mdW5jdGlvbiBlZGdlSW5kZXgobWVtYnJhbmU6IEZsb2F0MzJBcnJheSwgc3RyaWRlOiBudW1iZXIsIHJldmVyc2UgPSBmYWxzZSwgb3B0aW9ucz86IEVkZ2VPcHRpb25zKSB7XG4gIGNvbnN0IG4gPSBtZW1icmFuZS5sZW5ndGggLyBzdHJpZGU7XG4gIGNvbnN0IGxpbmtlZCA9IG9wdGlvbnM/LmxpbmtzID8gbmV3IFVpbnQzMkFycmF5KG1lbWJyYW5lLmJ1ZmZlciwgbWVtYnJhbmUuYnl0ZU9mZnNldCwgbWVtYnJhbmUubGVuZ3RoKSA6IG51bGw7XG4gIGNvbnN0IGVkZ2VzOiBFZGdlW10gPSBbXSxcbiAgICByb3dzID0gbmV3IE1hcDxudW1iZXIsIEVkZ2VbXT4oKSxcbiAgICB3aWRlOiBFZGdlW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICBjb25zdCBqID0gbGlua2VkID8gbGlua2VkW2kgKiBzdHJpZGUgKyBUQUlMX1dPUkRdIDogKGkgKyAocmV2ZXJzZSA/IG4gLSAxIDogMSkpICUgbjtcbiAgICBpZiAobGlua2VkICYmIChqID09PSBpIHx8IGogPj0gbikpIGNvbnRpbnVlOyAvLyBmcmVlIHZlcnRleCBvciBkZWFkIGxpbms6IG5vIGVkZ2UgdG8gaW5kZXhcbiAgICBjb25zdCB4ID0gbWVtYnJhbmVbaSAqIHN0cmlkZSArIDJdLFxuICAgICAgeSA9IG1lbWJyYW5lW2kgKiBzdHJpZGUgKyAzXSxcbiAgICAgIGJ4ID0gbWVtYnJhbmVbaiAqIHN0cmlkZSArIDJdLFxuICAgICAgYnkgPSBtZW1icmFuZVtqICogc3RyaWRlICsgM107XG4gICAgaWYgKCFbeCwgeSwgYngsIGJ5XS5ldmVyeShOdW1iZXIuaXNGaW5pdGUpKSB0aHJvdyBuZXcgRXJyb3IoXCJOb24tZmluaXRlIG1lbWJyYW5lIGdlb21ldHJ5XCIpO1xuICAgIGNvbnN0IGUgPSB7IHgsIHksIGR4OiBieCAtIHgsIGR5OiBieSAtIHksIGx4OiBNYXRoLm1pbih4LCBieCksIGh4OiBNYXRoLm1heCh4LCBieCksIGx5OiBNYXRoLm1pbih5LCBieSksIGh5OiBNYXRoLm1heCh5LCBieSkgfTtcbiAgICBlZGdlcy5wdXNoKGUpO1xuICAgIGNvbnN0IGxvdyA9IE1hdGguZmxvb3IoZS5seSAvIEJBTkQpLFxuICAgICAgaGlnaCA9IE1hdGguZmxvb3IoZS5oeSAvIEJBTkQpO1xuICAgIGlmIChoaWdoIC0gbG93ID4gMjU2KSB7XG4gICAgICB3aWRlLnB1c2goZSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgZm9yIChsZXQgcm93ID0gbG93OyByb3cgPD0gaGlnaDsgcm93KyspIHtcbiAgICAgIGNvbnN0IGxpc3QgPSByb3dzLmdldChyb3cpO1xuICAgICAgaWYgKGxpc3QpIGxpc3QucHVzaChlKTtcbiAgICAgIGVsc2Ugcm93cy5zZXQocm93LCBbZV0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4geyBlZGdlcywgcm93cywgd2lkZSB9O1xufVxuXG4vLyBMZWdhY3kgcGFydGljbGUgY291bnRzIHVzZSBwaXhlbC1yb3cgc2FtcGxpbmc7IGV4cGxpY2l0LWZpbGFtZW50IG1vZGUgdXNlc1xuLy8gZXhhY3QgeSBjb29yZGluYXRlcy4gVGhlIGdlb21ldHJ5IGZvcm11bGEvb3JkZXIgbWF0Y2hlcyB0aGUgcHJpb3IgZnVsbCBzY2FuLlxuZXhwb3J0IGZ1bmN0aW9uIHBvbHlnb25PY2N1cGFuY3kobWVtYnJhbmU6IEZsb2F0MzJBcnJheSwgc3RyaWRlID0gMTAsIGV4YWN0ID0gZmFsc2UsIG9wdGlvbnM/OiBFZGdlT3B0aW9ucykge1xuICBjb25zdCB7IHJvd3MsIHdpZGUgfSA9IGVkZ2VJbmRleChtZW1icmFuZSwgc3RyaWRlLCB0cnVlLCBvcHRpb25zKTtcbiAgY29uc3QgY2FjaGUgPSBuZXcgTWFwPG51bWJlciwgbnVtYmVyW10+KCk7XG4gIHJldHVybiAoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZSh4KSB8fCAhTnVtYmVyLmlzRmluaXRlKHkpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcih5KSxcbiAgICAgIHNjYW5ZID0gZXhhY3QgPyB5IDogcm93ICsgMC41O1xuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSByb3dzLmdldChNYXRoLmZsb29yKHNjYW5ZIC8gQkFORCkpID8/IFtdO1xuICAgIGlmIChleGFjdCkge1xuICAgICAgbGV0IGluc2lkZSA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBsaXN0IG9mIFtjYW5kaWRhdGVzLCB3aWRlXSlcbiAgICAgICAgZm9yIChjb25zdCBlIG9mIGxpc3QpIHtcbiAgICAgICAgICBpZiAoZS55ID4gc2NhblkgIT0gZS55ICsgZS5keSA+IHNjYW5ZICYmIGUueCArICgoc2NhblkgLSBlLnkpICogZS5keCkgLyBlLmR5IDw9IHgpIGluc2lkZSA9ICFpbnNpZGU7XG4gICAgICAgIH1cbiAgICAgIHJldHVybiBpbnNpZGU7XG4gICAgfVxuICAgIGxldCBjcm9zc2luZ3MgPSBjYWNoZS5nZXQocm93KTtcbiAgICBpZiAoIWNyb3NzaW5ncykge1xuICAgICAgY3Jvc3NpbmdzID0gW107XG4gICAgICBmb3IgKGNvbnN0IGxpc3Qgb2YgW2NhbmRpZGF0ZXMsIHdpZGVdKVxuICAgICAgICBmb3IgKGNvbnN0IGUgb2YgbGlzdCkge1xuICAgICAgICAgIGlmIChlLnkgPiBzY2FuWSAhPSBlLnkgKyBlLmR5ID4gc2NhblkpIGNyb3NzaW5ncy5wdXNoKGUueCArICgoc2NhblkgLSBlLnkpICogZS5keCkgLyBlLmR5KTtcbiAgICAgICAgfVxuICAgICAgY3Jvc3NpbmdzLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgICAgIGNhY2hlLnNldChyb3csIGNyb3NzaW5ncyk7XG4gICAgfVxuICAgIGxldCBsbyA9IDAsXG4gICAgICBoaSA9IGNyb3NzaW5ncy5sZW5ndGg7XG4gICAgd2hpbGUgKGxvIDwgaGkpIHtcbiAgICAgIGNvbnN0IG1pZCA9IChsbyArIGhpKSA+Pj4gMTtcbiAgICAgIGlmIChjcm9zc2luZ3NbbWlkXSA8PSB4KSBsbyA9IG1pZCArIDE7XG4gICAgICBlbHNlIGhpID0gbWlkO1xuICAgIH1cbiAgICByZXR1cm4gbG8gJSAyID09PSAxO1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcG9seWdvbkJvbmRDcm9zc2luZyhtZW1icmFuZTogRmxvYXQzMkFycmF5LCBzdHJpZGUgPSAxMCwgb3B0aW9ucz86IEVkZ2VPcHRpb25zKSB7XG4gIGNvbnN0IHsgZWRnZXMsIHJvd3MsIHdpZGUgfSA9IGVkZ2VJbmRleChtZW1icmFuZSwgc3RyaWRlLCBmYWxzZSwgb3B0aW9ucyk7XG4gIHJldHVybiAoYXg6IG51bWJlciwgYXk6IG51bWJlciwgYng6IG51bWJlciwgYnk6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR4ID0gYnggLSBheCxcbiAgICAgIGR5ID0gYnkgLSBheSxcbiAgICAgIG1pblggPSBNYXRoLm1pbihheCwgYngpLFxuICAgICAgbWF4WCA9IE1hdGgubWF4KGF4LCBieCksXG4gICAgICBtaW5ZID0gTWF0aC5taW4oYXksIGJ5KSxcbiAgICAgIG1heFkgPSBNYXRoLm1heChheSwgYnkpO1xuICAgIGNvbnN0IGNyb3NzZXMgPSAobGlzdDogRWRnZVtdKSA9PiB7XG4gICAgICBmb3IgKGNvbnN0IGUgb2YgbGlzdCkge1xuICAgICAgICBpZiAobWF4WCA8IGUubHggfHwgbWluWCA+IGUuaHggfHwgbWF4WSA8IGUubHkgfHwgbWluWSA+IGUuaHkpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkZW5vbWluYXRvciA9IGR4ICogZS5keSAtIGR5ICogZS5keDtcbiAgICAgICAgaWYgKE1hdGguYWJzKGRlbm9taW5hdG9yKSA8IDFlLTgpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB0ID0gKChlLnggLSBheCkgKiBlLmR5IC0gKGUueSAtIGF5KSAqIGUuZHgpIC8gZGVub21pbmF0b3I7XG4gICAgICAgIGNvbnN0IHUgPSAoKGUueCAtIGF4KSAqIGR5IC0gKGUueSAtIGF5KSAqIGR4KSAvIGRlbm9taW5hdG9yO1xuICAgICAgICBpZiAodCA+IDFlLTUgJiYgdCA8IDEgLSAxZS01ICYmIHUgPj0gMCAmJiB1IDw9IDEpIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH07XG4gICAgY29uc3QgbG93ID0gTWF0aC5mbG9vcihtaW5ZIC8gQkFORCksXG4gICAgICBoaWdoID0gTWF0aC5mbG9vcihtYXhZIC8gQkFORCk7XG4gICAgaWYgKGhpZ2ggLSBsb3cgPiAyKSByZXR1cm4gY3Jvc3NlcyhlZGdlcyk7XG4gICAgaWYgKGNyb3NzZXMod2lkZSkpIHJldHVybiB0cnVlO1xuICAgIGZvciAobGV0IHJvdyA9IGxvdzsgcm93IDw9IGhpZ2g7IHJvdysrKSBpZiAoY3Jvc3Nlcyhyb3dzLmdldChyb3cpID8/IFtdKSkgcmV0dXJuIHRydWU7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9O1xufVxuXG5leHBvcnQgdHlwZSBNZW1icmFuZUxvb3BzID0ge1xuICBsb29wczogbnVtYmVyOyAvLyBjbG9zZWQgbG9vcHMgZm91bmQgYnkgZm9sbG93aW5nIHRhaWwgbGlua3MgZnJvbSB1bnZpc2l0ZWQgdmVydGljZXNcbiAgYnJva2VuTGlua3M6IG51bWJlcjsgLy8gdmVydGljZXMgaSB3aXRoIGhlYWQodGFpbChpKSkgIT09IGkgb3IgdGFpbChoZWFkKGkpKSAhPT0gaVxuICBsb29wQXJlYXM6IHsgdmVydGljZXM6IG51bWJlcjsgYXJlYTogbnVtYmVyIH1bXTsgLy8gc2lnbmVkIHBpeGVsIGFyZWFzLCBsYXJnZXN0IHxhcmVhfCBmaXJzdFxufTtcblxuLy8gVG9wb2xvZ3kgb2YgYSBsaW5rLWZvbGxvd2VkIG1lbWJyYW5lLCBhbHdheXMgcmVhZCBmcm9tIHRoZSB0YWlsIGxpbmtzICh3b3JkXG4vLyA2KSBzaW5jZSBmdXNpb24vc2Npc3Npb24gY2FuIHJlLWxpbmsgdGhlIGJ1ZmZlciBpbnRvIHNldmVyYWwgY2xvc2VkIGxvb3BzLlxuLy8gSW5uZXIgbG9vcHMgd2luZCBvcHBvc2l0ZSB0byB0aGUgb3V0ZXIgb25lLCBzbyB0aGVpciBzaWduZWQgYXJlYXMgc3VidHJhY3QuXG4vLyBEZWdlbmVyYXRlIHNlbGYtbGlua3MgYW5kIGxpbmtzIHdpdGhvdXQgYSBkZXN0aW5hdGlvbiB2ZXJ0ZXggY2Fycnkgbm8gZWRnZTpcbi8vIGEgc2VsZi1saW5rIGlzIGEgZnJlZSB2ZXJ0ZXggaW4gbm8gbG9vcCwgd2hpbGUgYSBkZWFkIGxpbmsgY291bnRzIGFzIGJyb2tlblxuLy8gYW5kIG5ldmVyIGpvaW5zIGEgbG9vcC4gV2Fsa3Mgc3RvcCBhdCB2aXNpdGVkIHZlcnRpY2VzLCBzbyBicm9rZW4gdG9wb2xvZ3lcbi8vIGNhbm5vdCBsb29wIGZvcmV2ZXIgb3IgY291bnQgYSBjaGFpbiB0d2ljZS5cbmV4cG9ydCBmdW5jdGlvbiBwb2x5Z29uTG9vcHMobWVtYnJhbmU6IEZsb2F0MzJBcnJheSwgc3RyaWRlID0gMTAsIGNvdW50ID0gbWVtYnJhbmUubGVuZ3RoIC8gc3RyaWRlKTogTWVtYnJhbmVMb29wcyB7XG4gIGNvbnN0IHdvcmRzID0gbmV3IFVpbnQzMkFycmF5KG1lbWJyYW5lLmJ1ZmZlciwgbWVtYnJhbmUuYnl0ZU9mZnNldCwgbWVtYnJhbmUubGVuZ3RoKTtcbiAgY29uc3QgdmlzaXRlZCA9IG5ldyBVaW50OEFycmF5KGNvdW50KTtcbiAgY29uc3QgbG9vcEFyZWFzOiB7IHZlcnRpY2VzOiBudW1iZXI7IGFyZWE6IG51bWJlciB9W10gPSBbXTtcbiAgbGV0IGJyb2tlbkxpbmtzID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgY29uc3QgdGFpbCA9IHdvcmRzW2kgKiBzdHJpZGUgKyBUQUlMX1dPUkRdO1xuICAgIGNvbnN0IGhlYWQgPSB3b3Jkc1tpICogc3RyaWRlICsgSEVBRF9XT1JEXTtcbiAgICAvLyBvdXQtb2YtcmFuZ2UgbGlua3MgcmVhZCBhcyB1bmRlZmluZWQsIHNvIGRlYWQgbGlua3MgY291bnQgYXMgYnJva2VuXG4gICAgaWYgKHdvcmRzW3RhaWwgKiBzdHJpZGUgKyBIRUFEX1dPUkRdICE9PSBpIHx8IHdvcmRzW2hlYWQgKiBzdHJpZGUgKyBUQUlMX1dPUkRdICE9PSBpKSBicm9rZW5MaW5rcysrO1xuICAgIGlmICh2aXNpdGVkW2ldIHx8IHRhaWwgPT09IGkgfHwgdGFpbCA+PSBjb3VudCkgY29udGludWU7XG4gICAgLy8gZm9sbG93IHRhaWwgbGlua3Mgb25jZSBwZXIgbG9vcCwgdW50aWwgdGhlIHdhbGsgY2xvc2VzIGJhY2sgb24gaVxuICAgIGxldCBjdXJyZW50ID0gaTtcbiAgICBsZXQgdmVydGljZXMgPSAwO1xuICAgIGxldCBzaG9lbGFjZSA9IDA7XG4gICAgbGV0IGNsb3NlZCA9IGZhbHNlO1xuICAgIGZvciAoOzspIHtcbiAgICAgIHZpc2l0ZWRbY3VycmVudF0gPSAxO1xuICAgICAgY29uc3QgbmV4dCA9IHdvcmRzW2N1cnJlbnQgKiBzdHJpZGUgKyBUQUlMX1dPUkRdO1xuICAgICAgaWYgKG5leHQgPT09IGN1cnJlbnQgfHwgbmV4dCA+PSBjb3VudCkgYnJlYWs7XG4gICAgICBzaG9lbGFjZSArPSBtZW1icmFuZVtjdXJyZW50ICogc3RyaWRlICsgMl0gKiBtZW1icmFuZVtuZXh0ICogc3RyaWRlICsgM10gLSBtZW1icmFuZVtuZXh0ICogc3RyaWRlICsgMl0gKiBtZW1icmFuZVtjdXJyZW50ICogc3RyaWRlICsgM107XG4gICAgICB2ZXJ0aWNlcysrO1xuICAgICAgaWYgKG5leHQgPT09IGkpIHtcbiAgICAgICAgY2xvc2VkID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBpZiAodmlzaXRlZFtuZXh0XSkgYnJlYWs7XG4gICAgICBjdXJyZW50ID0gbmV4dDtcbiAgICB9XG4gICAgaWYgKGNsb3NlZCkgbG9vcEFyZWFzLnB1c2goeyB2ZXJ0aWNlcywgYXJlYTogc2hvZWxhY2UgLyAyIH0pO1xuICB9XG4gIGxvb3BBcmVhcy5zb3J0KChhLCBiKSA9PiBNYXRoLmFicyhiLmFyZWEpIC0gTWF0aC5hYnMoYS5hcmVhKSk7XG4gIHJldHVybiB7IGxvb3BzOiBsb29wQXJlYXMubGVuZ3RoLCBicm9rZW5MaW5rcywgbG9vcEFyZWFzIH07XG59XG4iLCIvLyBTZXBhcmF0ZSBzZWVkZWQgc3RyZWFtcyBmb3IgaW5pdGlhbCBwb3NpdGlvbnMva2V5cyBhbmQgQ1BVIHNwcm91dCBzY2hlZHVsaW5nLlxuLy8gR1BVIGluLXBsYWNlIGtlcm5lbHMgaW5oZXJpdGVkIGZyb20gdGhlIHByb3RvdHlwZSBhcmUgbm90IGJpdHdpc2UgZGV0ZXJtaW5pc3RpYy5cbmV4cG9ydCBmdW5jdGlvbiBzZWVkZWRSYW5kb20oc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IHN0YXRlID0gc2VlZCA+Pj4gMDtcbiAgcmV0dXJuICgpID0+IHtcbiAgICBzdGF0ZSA9IChzdGF0ZSArIDB4NmQyYjc5ZjUpID4+PiAwO1xuICAgIGxldCB0ID0gTWF0aC5pbXVsKHN0YXRlIF4gKHN0YXRlID4+PiAxNSksIHN0YXRlIHwgMSk7XG4gICAgdCBePSB0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIHQgfCA2MSk7XG4gICAgcmV0dXJuICgodCBeICh0ID4+PiAxNCkpID4+PiAwKSAvIDQyOTQ5NjcyOTY7XG4gIH07XG59XG4iLCJleHBvcnQgY2xhc3MgRnJhbWVCdWRnZXQge1xuICBwcml2YXRlIHN0ZXBNcyA9IDQ7XG4gIHByaXZhdGUgb3ZlcmhlYWRNcyA9IDI7XG4gIGNob29zZShtYXhTdGVwczogbnVtYmVyLCB0YXJnZXRGUFM6IG51bWJlcikge1xuICAgIGNvbnN0IGJ1ZGdldCA9IE1hdGgubWF4KDEsIDEwMDAgLyBNYXRoLm1heCgxLCB0YXJnZXRGUFMpIC0gMiAtIHRoaXMub3ZlcmhlYWRNcyk7XG4gICAgcmV0dXJuIE1hdGgubWF4KDEsIE1hdGgubWluKE1hdGguZmxvb3IobWF4U3RlcHMpLCBNYXRoLmZsb29yKGJ1ZGdldCAvIE1hdGgubWF4KDAuMSwgdGhpcy5zdGVwTXMpKSkpO1xuICB9XG4gIG9ic2VydmUoc3RlcHM6IG51bWJlciwgdG90YWxNczogbnVtYmVyLCBlbmNvZGVNczogbnVtYmVyKSB7XG4gICAgLy8gRml4ZWQgcGh5c2ljYWwgc3RlcHM7IGFkYXB0IGJhdGNoaW5nIG9ubHksIG5ldmVyIGR0IG9yIHNvbHZlciBpdGVyYXRpb25zLlxuICAgIHRoaXMuc3RlcE1zID0gMC44ICogdGhpcy5zdGVwTXMgKyAwLjIgKiBNYXRoLm1heCgwLjEsICh0b3RhbE1zIC0gdGhpcy5vdmVyaGVhZE1zKSAvIHN0ZXBzKTtcbiAgICB0aGlzLm92ZXJoZWFkTXMgPSAwLjkgKiB0aGlzLm92ZXJoZWFkTXMgKyAwLjEgKiBNYXRoLm1pbigzLCBlbmNvZGVNcyAvIE1hdGgubWF4KDEsIHN0ZXBzKSk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgRnJhbWVTYW1wbGUgPSB7IGF0OiBudW1iZXI7IHN0ZXBzOiBudW1iZXI7IGVuY29kZU1zOiBudW1iZXI7IHF1ZXVlVGFpbE1zOiBudW1iZXI7IHRvdGFsTXM6IG51bWJlciB9O1xuZnVuY3Rpb24gZGlzdHJpYnV0aW9uKHZhbHVlczogbnVtYmVyW10pIHtcbiAgY29uc3Qgc29ydGVkID0gWy4uLnZhbHVlc10uc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICByZXR1cm4gc29ydGVkLmxlbmd0aFxuICAgID8geyBtZWRpYW46IHNvcnRlZFtzb3J0ZWQubGVuZ3RoID4+IDFdLCBwOTU6IHNvcnRlZFtNYXRoLm1pbihzb3J0ZWQubGVuZ3RoIC0gMSwgTWF0aC5mbG9vcihzb3J0ZWQubGVuZ3RoICogMC45NSkpXSwgbWF4OiBzb3J0ZWQuYXQoLTEpIH1cbiAgICA6IG51bGw7XG59XG5leHBvcnQgY2xhc3MgTGl2ZVBlcmZvcm1hbmNlIHtcbiAgcHJpdmF0ZSBmcmFtZXM6IEZyYW1lU2FtcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBpbnB1dHM6IG51bWJlcltdID0gW107XG4gIGlucHV0VmVyc2lvbiA9IDA7XG4gIHByaXZhdGUgcHJvY2Vzc2VkVmVyc2lvbiA9IDA7XG4gIHByaXZhdGUgaW5wdXRBdCA9IDA7XG4gIGNvYWxlc2NlZElucHV0cyA9IDA7XG4gIGlucHV0KCkge1xuICAgIHRoaXMuaW5wdXRBdCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJldHVybiArK3RoaXMuaW5wdXRWZXJzaW9uO1xuICB9XG4gIGlucHV0U25hcHNob3QoKSB7XG4gICAgcmV0dXJuIHsgdmVyc2lvbjogdGhpcy5pbnB1dFZlcnNpb24sIGF0OiB0aGlzLmlucHV0QXQgfTtcbiAgfVxuICBmcmFtZShzYW1wbGU6IEZyYW1lU2FtcGxlLCBpbnB1dDogeyB2ZXJzaW9uOiBudW1iZXI7IGF0OiBudW1iZXIgfSkge1xuICAgIHRoaXMuZnJhbWVzLnB1c2goc2FtcGxlKTtcbiAgICBpZiAodGhpcy5mcmFtZXMubGVuZ3RoID4gNjAwKSB0aGlzLmZyYW1lcy5zaGlmdCgpO1xuICAgIGlmIChpbnB1dC52ZXJzaW9uID4gdGhpcy5wcm9jZXNzZWRWZXJzaW9uKSB7XG4gICAgICB0aGlzLmNvYWxlc2NlZElucHV0cyArPSBNYXRoLm1heCgwLCBpbnB1dC52ZXJzaW9uIC0gdGhpcy5wcm9jZXNzZWRWZXJzaW9uIC0gMSk7XG4gICAgICB0aGlzLnByb2Nlc3NlZFZlcnNpb24gPSBpbnB1dC52ZXJzaW9uO1xuICAgICAgdGhpcy5pbnB1dHMucHVzaChzYW1wbGUuYXQgLSBpbnB1dC5hdCk7XG4gICAgICBpZiAodGhpcy5pbnB1dHMubGVuZ3RoID4gMjU2KSB0aGlzLmlucHV0cy5zaGlmdCgpO1xuICAgIH1cbiAgfVxuICBjbGVhckZyYW1lcygpIHtcbiAgICB0aGlzLmZyYW1lcy5sZW5ndGggPSAwO1xuICB9XG4gIHNuYXBzaG90KCkge1xuICAgIGNvbnN0IGZyYW1lcyA9IHRoaXMuZnJhbWVzLFxuICAgICAgc3BhbiA9IGZyYW1lcy5sZW5ndGggPiAxID8gKGZyYW1lcy5hdCgtMSkhLmF0IC0gZnJhbWVzWzBdLmF0KSAvIDEwMDAgOiAwO1xuICAgIGNvbnN0IGludGVydmFscyA9IGZyYW1lcy5zbGljZSgxKS5tYXAoKGYsIGkpID0+IGYuYXQgLSBmcmFtZXNbaV0uYXQpO1xuICAgIHJldHVybiB7XG4gICAgICB3aW5kb3dGcmFtZXM6IGZyYW1lcy5sZW5ndGgsXG4gICAgICByZW5kZXJGUFM6IHNwYW4gPyAoZnJhbWVzLmxlbmd0aCAtIDEpIC8gc3BhbiA6IDAsXG4gICAgICBzdGVwc1BlclNlY29uZDogc3BhbiA/IGZyYW1lcy5zbGljZSgxKS5yZWR1Y2UoKG4sIGYpID0+IG4gKyBmLnN0ZXBzLCAwKSAvIHNwYW4gOiAwLFxuICAgICAgZnJhbWVJbnRlcnZhbE1zOiBkaXN0cmlidXRpb24oaW50ZXJ2YWxzKSxcbiAgICAgIGVuY29kZU1zOiBkaXN0cmlidXRpb24oZnJhbWVzLm1hcCgoZikgPT4gZi5lbmNvZGVNcykpLFxuICAgICAgcXVldWVUYWlsTXM6IGRpc3RyaWJ1dGlvbihmcmFtZXMubWFwKChmKSA9PiBmLnF1ZXVlVGFpbE1zKSksXG4gICAgICBpbnB1dFRvQ29tcGxldGVkRnJhbWVNczogZGlzdHJpYnV0aW9uKHRoaXMuaW5wdXRzKSxcbiAgICAgIGNvYWxlc2NlZElucHV0czogdGhpcy5jb2FsZXNjZWRJbnB1dHMsXG4gICAgfTtcbiAgfVxufVxuIiwiaW1wb3J0IGZpbGFtZW50Q29kZSBmcm9tIFwiLi9zaGFkZXJzL2ZpbGFtZW50LWRldGFpbC53Z3NsXCI7XG5pbXBvcnQgbnVjbGVhckNvZGUgZnJvbSBcIi4vc2hhZGVycy9udWNsZWFyLWRldGFpbC53Z3NsXCI7XG5pbXBvcnQgbGlua0NvZGUgZnJvbSBcIi4vc2hhZGVycy9jb3J0aWNhbC1saW5rcy53Z3NsXCI7XG5leHBvcnQgY2xhc3MgUmVuZGVyTW9kdWxlIHtcbiAgcHJpdmF0ZSBkZXZpY2U6IEdQVURldmljZTtcbiAgcHJpdmF0ZSBjYW52YXNGb3JtYXQ6IEdQVVRleHR1cmVGb3JtYXQ7XG5cbiAgLy8gUmVuZGVyaW5nIHJlc291cmNlc1xuICBwcml2YXRlIGludGVybWVkaWF0ZVRleHR1cmU6IEdQVVRleHR1cmU7XG4gIHByaXZhdGUgY29tcHV0ZVJlbmRlclBpcGVsaW5lOiBHUFVDb21wdXRlUGlwZWxpbmU7XG4gIHByaXZhdGUgcmVuZGVyUGlwZWxpbmU6IEdQVVJlbmRlclBpcGVsaW5lO1xuICBwcml2YXRlIGJpbmRHcm91cFBvc3RQcm9jZXNzOiBHUFVCaW5kR3JvdXA7XG4gIHByaXZhdGUgcmVuZGVyQmluZEdyb3VwOiBHUFVCaW5kR3JvdXA7XG4gIHByaXZhdGUgcG9zdExheW91dDpHUFVCaW5kR3JvdXBMYXlvdXQ7XG4gIHByaXZhdGUgcG9zdEVudHJpZXM6R1BVQmluZEdyb3VwRW50cnlbXTtcbiAgcHJpdmF0ZSBzY3JlZW5MYXlvdXQ6R1BVQmluZEdyb3VwTGF5b3V0O1xuICBwcml2YXRlIHNjcmVlblNhbXBsZXI6R1BVU2FtcGxlcjtcbiAgcHJpdmF0ZSB0aW1pbmc6e3F1ZXJ5OkdQVVF1ZXJ5U2V0O3Jlc29sdmU6R1BVQnVmZmVyO3JlYWQ6R1BVQnVmZmVyO2J1c3k6Ym9vbGVhbjtmcmFtZXM6bnVtYmVyfXxudWxsPW51bGw7XG4gIHByaXZhdGUgZmlsYW1lbnRQaXBlbGluZTpHUFVSZW5kZXJQaXBlbGluZXxudWxsPW51bGw7XG4gIHByaXZhdGUgZmlsYW1lbnRHcm91cHM6e2dyb3VwOkdQVUJpbmRHcm91cDtjb3VudDpudW1iZXJ9W109W107XG4gIHByaXZhdGUgY29ydGV4UGlwZWxpbmU6R1BVUmVuZGVyUGlwZWxpbmV8bnVsbD1udWxsO1xuICBwcml2YXRlIGxpbmtQaXBlbGluZTpHUFVSZW5kZXJQaXBlbGluZXxudWxsPW51bGw7XG4gIHByaXZhdGUgbGlua0dyb3Vwczp7Z3JvdXA6R1BVQmluZEdyb3VwO2NvdW50Om51bWJlcjt2aXNpYmxlOigpPT5ib29sZWFufVtdPVtdO1xuICBwdWJsaWMgbGlua0RldGFpbD10cnVlO1xuICBwcml2YXRlIG51Y2xlYXJQaXBlbGluZTpHUFVSZW5kZXJQaXBlbGluZXxudWxsPW51bGw7XG4gIHByaXZhdGUgbnVjbGVhckdyb3Vwczp7Z3JvdXA6R1BVQmluZEdyb3VwO2ZpcnN0Om51bWJlcjtjb3VudDpudW1iZXI7dmlzaWJsZTooKT0+Ym9vbGVhbn1bXT1bXTtcbiAgcHJpdmF0ZSBjb3J0ZXhHcm91cHM6e2dyb3VwOkdQVUJpbmRHcm91cDtjb3VudDpudW1iZXI7dmlzaWJsZTooKT0+Ym9vbGVhbn1bXT1bXTtcbiAgcHJpdmF0ZSBmaWxhbWVudE91dHB1dDpHUFVCdWZmZXJ8bnVsbD1udWxsO1xuICBwdWJsaWMgZmlsYW1lbnREZXRhaWw9dHJ1ZTtcbiAgcHVibGljIG9wdGljYWxHcHVNczpudW1iZXJ8bnVsbD1udWxsO1xuICBwcml2YXRlIHNwZWNpbWVuUGlwZWxpbmU6IEdQVUNvbXB1dGVQaXBlbGluZTtcbiAgcHJpdmF0ZSBzcGVjaW1lbkJpbmRHcm91cDogR1BVQmluZEdyb3VwO1xuICBwcml2YXRlIHNwZWNpbWVuTGF5b3V0OiBHUFVCaW5kR3JvdXBMYXlvdXQ7XG4gIHByaXZhdGUgcHJlcGFyZXNTcGVjaW1lbjogYm9vbGVhbjtcbiAgcHJpdmF0ZSB2aWV3QnVmZmVyOiBHUFVCdWZmZXI7XG4gIHByaXZhdGUgc2l6ZTogeyB3aWR0aDogbnVtYmVyOyBoZWlnaHQ6IG51bWJlciB9O1xuICBwcml2YXRlIG91dHB1dDogeyB3aWR0aDogbnVtYmVyOyBoZWlnaHQ6IG51bWJlciB9O1xuICAvLyBgZ2xpZGVgIGlzIHRoZSB0aW1lIGNvbnN0YW50LCBpbiBzZWNvbmRzLCB3aXRoIHdoaWNoIHRoZSB2aWV3IG1vdmVzIHRvIHRoZSBmcmFtZWQgcmVnaW9uLlxuICByZWFkb25seSB2aWV3ID0geyBtb2RlOiAxLCB6b29tOiAzLCBmb2N1czogMC4xNSwgY29udHJhc3Q6IDEuMiwgY2hyb21hOiAwLjQ1LCBncmFpbjogMC42LCBmb2xsb3c6IHRydWUsIGF1dG9GaXQ6IHRydWUsIHByZXlTdGFpbjogMCwgc2NlbnQ6IDAsIGRpc2g6IDAsIGN5dG9wbGFzbTogMCwgZ2xpZGU6IDAuMDg1LCB0aWdodDogZmFsc2UsIG9wdGljYWw6IDAsIGNoYW5uZWw6IDAgfTtcbiAgdmlld3BvcnQ6IHsgd2lkdGg6IG51bWJlcjsgaGVpZ2h0OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHZpZXdwb3J0U2l6ZSgpIHsgcmV0dXJuIHRoaXMudmlld3BvcnQgPz8ge3dpZHRoOndpbmRvdy5pbm5lcldpZHRoLGhlaWdodDp3aW5kb3cuaW5uZXJIZWlnaHR9OyB9XG4gIHByaXZhdGUgcmVuZGVyZWQgPSAwO1xuICByZWFkb25seSBjYW1lcmE6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgcHJpdmF0ZSBjYW1lcmFUYXJnZXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcblxuICBwcml2YXRlIGV4dGVudCA9IHsgd2lkdGg6IDIwMCwgaGVpZ2h0OiAyMDAgfTtcbiAgc2V0Q2VsbEJvdW5kcyhsZWZ0OiBudW1iZXIsIHJpZ2h0OiBudW1iZXIsIHRvcDogbnVtYmVyLCBib3R0b206IG51bWJlcikge1xuICAgIGlmICghW2xlZnQsIHJpZ2h0LCB0b3AsIGJvdHRvbV0uZXZlcnkoTnVtYmVyLmlzRmluaXRlKSB8fCByaWdodCA8PSBsZWZ0IHx8IGJvdHRvbSA8PSB0b3ApIHJldHVybjtcbiAgICB0aGlzLmNhbWVyYVRhcmdldCA9IHsgeDogKGxlZnQgKyByaWdodCkgLyAyLCB5OiAodG9wICsgYm90dG9tKSAvIDIgfTtcbiAgICB0aGlzLmV4dGVudCA9IHsgd2lkdGg6IHJpZ2h0IC0gbGVmdCwgaGVpZ2h0OiBib3R0b20gLSB0b3AgfTtcbiAgfVxuICBwcml2YXRlIGZpdHRlZFpvb20oKSB7XG4gICAgY29uc3Qge3dpZHRoLGhlaWdodH09dGhpcy52aWV3cG9ydFNpemUoKTtcbiAgICAvLyBgdGlnaHRgIGlzIGZvciBzdGlsbHMgd2l0aG91dCBwYWdlIGZ1cm5pdHVyZTogdGhlIGZyYW1lZCByZWdpb24gZmlsbHMgdGhlIGltYWdlLlxuICAgIGlmICh0aGlzLnZpZXcudGlnaHQpIHJldHVybiBNYXRoLm1heCgwLjIsIE1hdGgubWluKDgsICh3aWR0aCAqIDAuOTApIC8gdGhpcy5leHRlbnQud2lkdGgsIChoZWlnaHQgKiAwLjkwKSAvIHRoaXMuZXh0ZW50LmhlaWdodCkpO1xuICAgIHJldHVybiBNYXRoLm1heCgwLjIsIE1hdGgubWluKHRoaXMudmlldy5vcHRpY2FsPT09MT84OjMuOCwgKHdpZHRoICogMC43NikgLyB0aGlzLmV4dGVudC53aWR0aCwgKE1hdGgubWF4KDEwMCwgaGVpZ2h0IC0gMTYwKSAqIDAuNzgpIC8gdGhpcy5leHRlbnQuaGVpZ2h0KSk7XG4gIH1cbiAgZml0SW1tZWRpYXRlbHkoKSB7XG4gICAgaWYgKHRoaXMudmlldy5hdXRvRml0KSB0aGlzLnZpZXcuem9vbSA9IHRoaXMuZml0dGVkWm9vbSgpO1xuICAgIGlmICh0aGlzLnZpZXcuZm9sbG93KSBPYmplY3QuYXNzaWduKHRoaXMuY2FtZXJhLCB0aGlzLmNhbWVyYVRhcmdldCk7XG4gIH1cbiAgcHJpdmF0ZSBzY3JlZW5TY2FsZSgpIHtcbiAgICBjb25zdCB7d2lkdGgsaGVpZ2h0fT10aGlzLnZpZXdwb3J0U2l6ZSgpO1xuICAgIHJldHVybiB7IHg6ICh0aGlzLnZpZXcuem9vbSAqIHRoaXMuc2l6ZS53aWR0aCkgLyB3aWR0aCwgeTogKHRoaXMudmlldy56b29tICogdGhpcy5zaXplLmhlaWdodCkgLyBoZWlnaHQgfTtcbiAgfVxuICBwcml2YXRlIG91dHB1dFNjYWxlKCkge1xuICAgIGNvbnN0IHt3aWR0aCxoZWlnaHR9PXRoaXMudmlld3BvcnRTaXplKCk7XG4gICAgcmV0dXJuIHsgeDogKHRoaXMudmlldy56b29tICogdGhpcy5vdXRwdXQud2lkdGgpIC8gd2lkdGgsIHk6ICh0aGlzLnZpZXcuem9vbSAqIHRoaXMub3V0cHV0LmhlaWdodCkgLyBoZWlnaHQgfTtcbiAgfVxuICBzY3JlZW5Ub1dvcmxkKHg6IG51bWJlciwgeTogbnVtYmVyKSB7XG4gICAgaWYgKCF0aGlzLnZpZXcubW9kZSkgcmV0dXJuIHsgeCwgeSB9O1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5zY3JlZW5TY2FsZSgpO1xuICAgIHJldHVybiB7IHg6IHRoaXMuY2FtZXJhLnggKyAoeCAtIHRoaXMuc2l6ZS53aWR0aCAvIDIpIC8gc2NhbGUueCwgeTogdGhpcy5jYW1lcmEueSArICh5IC0gdGhpcy5zaXplLmhlaWdodCAvIDIpIC8gc2NhbGUueSB9O1xuICB9XG4gIHdvcmxkVG9TY3JlZW4oeDogbnVtYmVyLCB5OiBudW1iZXIpIHtcbiAgICBpZiAoIXRoaXMudmlldy5tb2RlKSByZXR1cm4geyB4LCB5IH07XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLnNjcmVlblNjYWxlKCk7XG4gICAgcmV0dXJuIHsgeDogKHggLSB0aGlzLmNhbWVyYS54KSAqIHNjYWxlLnggKyB0aGlzLnNpemUud2lkdGggLyAyLCB5OiAoeSAtIHRoaXMuY2FtZXJhLnkpICogc2NhbGUueSArIHRoaXMuc2l6ZS5oZWlnaHQgLyAyIH07XG4gIH1cblxuICBwcml2YXRlIFRFWFRVUkVfV09SS0dST1VQX0NPVU5UOiBbbnVtYmVyLCBudW1iZXJdO1xuICBwcml2YXRlIE9VVFBVVF9XT1JLR1JPVVBfQ09VTlQ6IFtudW1iZXIsIG51bWJlcl07XG5cbiAgcHVibGljIGNvbnN0cnVjdG9yKFxuICAgIGRldmljZTogR1BVRGV2aWNlLFxuICAgIGNhbnZhc0Zvcm1hdDogR1BVVGV4dHVyZUZvcm1hdCxcbiAgICBjYW52YXNTaXplOiB7IHdpZHRoOiBudW1iZXI7IGhlaWdodDogbnVtYmVyIH0sXG4gICAgcmVuZGVyU2hhZGVyOiBHUFVTaGFkZXJNb2R1bGUsXG4gICAgdGV4dHVyZXM6IHtcbiAgICAgIHNpemU6IHsgd2lkdGg6IG51bWJlcjsgaGVpZ2h0OiBudW1iZXIgfTtcbiAgICB9LFxuICAgIHNoYXJlZExheW91dEVudHJpZXM6IEdQVUJpbmRHcm91cExheW91dEVudHJ5W10sXG4gICAgc2hhcmVkQmluZEdyb3VwRW50cmllczogR1BVQmluZEdyb3VwRW50cnlbXSxcbiAgICBnZW9tZXRyeTogR1BVQnVmZmVyQmluZGluZyxcbiAgICBleHRlcm5hbFNwZWNpbWVuPzogR1BVVGV4dHVyZSxcbiAgICBvdXRwdXRTaXplID0gY2FudmFzU2l6ZSxcbiAgICBzY2VudD86IEdQVVRleHR1cmUsXG4gICAgb2JzZXJ2YXRpb24gPSBmYWxzZVxuICApIHtcbiAgICB0aGlzLmRldmljZSA9IGRldmljZTtcbiAgICB0aGlzLmNhbnZhc0Zvcm1hdCA9IGNhbnZhc0Zvcm1hdDtcbiAgICB0aGlzLnNpemUgPSBjYW52YXNTaXplO1xuICAgIHRoaXMub3V0cHV0ID0gb3V0cHV0U2l6ZTtcbiAgICB0aGlzLmNhbWVyYSA9IHsgeDogY2FudmFzU2l6ZS53aWR0aCAvIDIsIHk6IGNhbnZhc1NpemUuaGVpZ2h0IC8gMiB9O1xuICAgIHRoaXMuY2FtZXJhVGFyZ2V0ID0geyAuLi50aGlzLmNhbWVyYSB9O1xuICAgIHRoaXMuVEVYVFVSRV9XT1JLR1JPVVBfQ09VTlQgPSBbTWF0aC5jZWlsKHRleHR1cmVzLnNpemUud2lkdGggLyAxNiksIE1hdGguY2VpbCh0ZXh0dXJlcy5zaXplLmhlaWdodCAvIDE2KV07XG4gICAgdGhpcy5PVVRQVVRfV09SS0dST1VQX0NPVU5UID0gW01hdGguY2VpbChvdXRwdXRTaXplLndpZHRoIC8gMTYpLCBNYXRoLmNlaWwob3V0cHV0U2l6ZS5oZWlnaHQgLyAxNildO1xuXG4gICAgY29uc3QgQklORElOR19JTlRFUk1FRElBVEVfVEVYVFVSRSA9IDEwO1xuICAgIHRoaXMudmlld0J1ZmZlciA9IGRldmljZS5jcmVhdGVCdWZmZXIoeyBzaXplOiA4MCwgdXNhZ2U6IEdQVUJ1ZmZlclVzYWdlLlVOSUZPUk0gfCBHUFVCdWZmZXJVc2FnZS5DT1BZX0RTVCB9KTtcbiAgICB0aGlzLnByZXBhcmVzU3BlY2ltZW4gPSAhZXh0ZXJuYWxTcGVjaW1lbjtcbiAgICBjb25zdCBzcGVjaW1lbiA9XG4gICAgICBleHRlcm5hbFNwZWNpbWVuID8/XG4gICAgICBkZXZpY2UuY3JlYXRlVGV4dHVyZSh7XG4gICAgICAgIHNpemU6IFt0ZXh0dXJlcy5zaXplLndpZHRoLCB0ZXh0dXJlcy5zaXplLmhlaWdodF0sXG4gICAgICAgIGZvcm1hdDogXCJyZ2JhMTZmbG9hdFwiLFxuICAgICAgICB1c2FnZTogR1BVVGV4dHVyZVVzYWdlLlNUT1JBR0VfQklORElORyB8IEdQVVRleHR1cmVVc2FnZS5URVhUVVJFX0JJTkRJTkcsXG4gICAgICB9KTtcbiAgICBjb25zdCBzcGVjaW1lblZpZXcgPSBzcGVjaW1lbi5jcmVhdGVWaWV3KCk7XG4gICAgY29uc3Qgc3BlY2ltZW5MYXlvdXQgPSBkZXZpY2UuY3JlYXRlQmluZEdyb3VwTGF5b3V0KHtcbiAgICAgIGVudHJpZXM6IFtcbiAgICAgICAgLi4uc2hhcmVkTGF5b3V0RW50cmllcyxcbiAgICAgICAgeyBiaW5kaW5nOiAxMywgdmlzaWJpbGl0eTogR1BVU2hhZGVyU3RhZ2UuQ09NUFVURSwgYnVmZmVyOiB7IHR5cGU6IFwicmVhZC1vbmx5LXN0b3JhZ2VcIiB9IH0sXG4gICAgICAgIHsgYmluZGluZzogMTYsIHZpc2liaWxpdHk6IEdQVVNoYWRlclN0YWdlLkNPTVBVVEUsIHN0b3JhZ2VUZXh0dXJlOiB7IGFjY2VzczogXCJ3cml0ZS1vbmx5XCIsIGZvcm1hdDogXCJyZ2JhMTZmbG9hdFwiIH0gfSxcbiAgICAgIF0sXG4gICAgfSk7XG4gICAgdGhpcy5zcGVjaW1lbkxheW91dCA9IHNwZWNpbWVuTGF5b3V0O1xuICAgIHRoaXMuc3BlY2ltZW5CaW5kR3JvdXAgPSBkZXZpY2UuY3JlYXRlQmluZEdyb3VwKHtcbiAgICAgIGxheW91dDogc3BlY2ltZW5MYXlvdXQsXG4gICAgICBlbnRyaWVzOiBbLi4uc2hhcmVkQmluZEdyb3VwRW50cmllcywgeyBiaW5kaW5nOiAxMywgcmVzb3VyY2U6IGdlb21ldHJ5IH0sIHsgYmluZGluZzogMTYsIHJlc291cmNlOiBzcGVjaW1lblZpZXcgfV0sXG4gICAgfSk7XG4gICAgdGhpcy5zcGVjaW1lblBpcGVsaW5lID0gZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7XG4gICAgICBsYXlvdXQ6IGRldmljZS5jcmVhdGVQaXBlbGluZUxheW91dCh7IGJpbmRHcm91cExheW91dHM6IFtzcGVjaW1lbkxheW91dF0gfSksXG4gICAgICBjb21wdXRlOiB7IG1vZHVsZTogcmVuZGVyU2hhZGVyLCBlbnRyeVBvaW50OiBvYnNlcnZhdGlvbiA/IFwiYnVpbGRfb2JzZXJ2YXRpb25cIiA6IFwiYnVpbGRfc3BlY2ltZW5cIiB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnRlcm1lZGlhdGVUZXh0dXJlID0gdGhpcy5kZXZpY2UuY3JlYXRlVGV4dHVyZSh7XG4gICAgICBzaXplOiBbb3V0cHV0U2l6ZS53aWR0aCwgb3V0cHV0U2l6ZS5oZWlnaHRdLFxuICAgICAgZm9ybWF0OiBcInJnYmE4dW5vcm1cIixcbiAgICAgIHVzYWdlOiBHUFVUZXh0dXJlVXNhZ2UuU1RPUkFHRV9CSU5ESU5HIHwgR1BVVGV4dHVyZVVzYWdlLlRFWFRVUkVfQklORElORyB8IEdQVVRleHR1cmVVc2FnZS5DT1BZX1NSQyB8IEdQVVRleHR1cmVVc2FnZS5SRU5ERVJfQVRUQUNITUVOVCxcbiAgICB9KTtcblxuICAgIGNvbnN0IGJpbmRHcm91cExheW91dFBvc3RQcm9jZXNzID0gdGhpcy5kZXZpY2UuY3JlYXRlQmluZEdyb3VwTGF5b3V0KHtcbiAgICAgIGxhYmVsOiBcImJpbmRHcm91cExheW91dFBvc3RQcm9jZXNzXCIsXG4gICAgICBlbnRyaWVzOiBbXG4gICAgICAgIC4uLnNoYXJlZExheW91dEVudHJpZXMsXG4gICAgICAgIHsgYmluZGluZzogMTEsIHZpc2liaWxpdHk6IEdQVVNoYWRlclN0YWdlLkNPTVBVVEUsIHRleHR1cmU6IHsgc2FtcGxlVHlwZTogXCJmbG9hdFwiIH0gfSxcbiAgICAgICAgeyBiaW5kaW5nOiAxMiwgdmlzaWJpbGl0eTogR1BVU2hhZGVyU3RhZ2UuQ09NUFVURSwgc2FtcGxlcjogeyB0eXBlOiBcImZpbHRlcmluZ1wiIH0gfSxcbiAgICAgICAgeyBiaW5kaW5nOiAxNywgdmlzaWJpbGl0eTogR1BVU2hhZGVyU3RhZ2UuQ09NUFVURSwgYnVmZmVyOiB7IHR5cGU6IFwidW5pZm9ybVwiIH0gfSxcbiAgICAgICAgeyBiaW5kaW5nOiAxOCwgdmlzaWJpbGl0eTogR1BVU2hhZGVyU3RhZ2UuQ09NUFVURSwgdGV4dHVyZTogeyBzYW1wbGVUeXBlOiBcInVuZmlsdGVyYWJsZS1mbG9hdFwiIH0gfSxcbiAgICAgICAge1xuICAgICAgICAgIGJpbmRpbmc6IEJJTkRJTkdfSU5URVJNRURJQVRFX1RFWFRVUkUsXG4gICAgICAgICAgdmlzaWJpbGl0eTogR1BVU2hhZGVyU3RhZ2UuQ09NUFVURSB8IEdQVVNoYWRlclN0YWdlLkZSQUdNRU5ULFxuICAgICAgICAgIHN0b3JhZ2VUZXh0dXJlOiB7XG4gICAgICAgICAgICBhY2Nlc3M6IFwid3JpdGUtb25seVwiLFxuICAgICAgICAgICAgZm9ybWF0OiBcInJnYmE4dW5vcm1cIixcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9KTtcblxuICAgIHRoaXMucG9zdExheW91dD1iaW5kR3JvdXBMYXlvdXRQb3N0UHJvY2VzcztcbiAgICB0aGlzLnBvc3RFbnRyaWVzPVtcbiAgICAgICAgLi4uc2hhcmVkQmluZEdyb3VwRW50cmllcyxcbiAgICAgICAgeyBiaW5kaW5nOiAxMSwgcmVzb3VyY2U6IHNwZWNpbWVuVmlldyB9LFxuICAgICAgICB7IGJpbmRpbmc6IDEyLCByZXNvdXJjZTogZGV2aWNlLmNyZWF0ZVNhbXBsZXIoeyBtYWdGaWx0ZXI6IFwibGluZWFyXCIsIG1pbkZpbHRlcjogXCJsaW5lYXJcIiB9KSB9LFxuICAgICAgICB7IGJpbmRpbmc6IDE3LCByZXNvdXJjZTogeyBidWZmZXI6IHRoaXMudmlld0J1ZmZlciB9IH0sXG4gICAgICAgIC8vIFBhZ2VzIHdpdGhvdXQgYSBzY2VudCBmaWVsZCBiaW5kIG9uZSBlbXB0eSB0ZXhlbC5cbiAgICAgICAgeyBiaW5kaW5nOiAxOCwgcmVzb3VyY2U6IChzY2VudCA/PyBkZXZpY2UuY3JlYXRlVGV4dHVyZSh7IHNpemU6IFsxLCAxXSwgZm9ybWF0OiBcInJnOHVub3JtXCIsIHVzYWdlOiBHUFVUZXh0dXJlVXNhZ2UuVEVYVFVSRV9CSU5ESU5HIH0pKS5jcmVhdGVWaWV3KCkgfSxcbiAgICAgICAge1xuICAgICAgICAgIGJpbmRpbmc6IEJJTkRJTkdfSU5URVJNRURJQVRFX1RFWFRVUkUsXG4gICAgICAgICAgcmVzb3VyY2U6IHRoaXMuaW50ZXJtZWRpYXRlVGV4dHVyZS5jcmVhdGVWaWV3KCksXG4gICAgICAgIH0sXG4gICAgICBdO1xuICAgIHRoaXMuYmluZEdyb3VwUG9zdFByb2Nlc3MgPSB0aGlzLmRldmljZS5jcmVhdGVCaW5kR3JvdXAoe2xheW91dDp0aGlzLnBvc3RMYXlvdXQsZW50cmllczp0aGlzLnBvc3RFbnRyaWVzfSk7XG5cbiAgICBjb25zdCBwaXBlbGluZUxheW91dFBvc3RQcm9jZXNzID0gdGhpcy5kZXZpY2UuY3JlYXRlUGlwZWxpbmVMYXlvdXQoe1xuICAgICAgbGFiZWw6IFwicGlwZWxpbmVMYXlvdXRQb3N0UHJvY2Vzc1wiLFxuICAgICAgYmluZEdyb3VwTGF5b3V0czogW2JpbmRHcm91cExheW91dFBvc3RQcm9jZXNzXSxcbiAgICB9KTtcblxuICAgIHRoaXMuY29tcHV0ZVJlbmRlclBpcGVsaW5lID0gdGhpcy5kZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHtcbiAgICAgIGxheW91dDogcGlwZWxpbmVMYXlvdXRQb3N0UHJvY2VzcyxcbiAgICAgIGNvbXB1dGU6IHsgbW9kdWxlOiByZW5kZXJTaGFkZXIsIGVudHJ5UG9pbnQ6IFwicmVuZGVyXCIgfSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHNjcmVlblNhbXBsZXIgPSB0aGlzLmRldmljZS5jcmVhdGVTYW1wbGVyKHtcbiAgICAgIG1hZ0ZpbHRlcjogXCJuZWFyZXN0XCIsXG4gICAgICBtaW5GaWx0ZXI6IFwibmVhcmVzdFwiLFxuICAgIH0pO1xuICAgIHRoaXMuc2NyZWVuU2FtcGxlcj1zY3JlZW5TYW1wbGVyO1xuXG4gICAgY29uc3QgcmVuZGVyQmluZEdyb3VwTGF5b3V0ID0gdGhpcy5kZXZpY2UuY3JlYXRlQmluZEdyb3VwTGF5b3V0KHtcbiAgICAgIGxhYmVsOiBcIlJlbmRlciBCaW5kIEdyb3VwIExheW91dFwiLFxuICAgICAgZW50cmllczogW1xuICAgICAgICB7IGJpbmRpbmc6IDAsIHZpc2liaWxpdHk6IEdQVVNoYWRlclN0YWdlLkZSQUdNRU5ULCBzYW1wbGVyOiB7IHR5cGU6IFwibm9uLWZpbHRlcmluZ1wiIH0gfSxcbiAgICAgICAgeyBiaW5kaW5nOiAxLCB2aXNpYmlsaXR5OiBHUFVTaGFkZXJTdGFnZS5GUkFHTUVOVCwgdGV4dHVyZToge30gfSxcbiAgICAgIF0sXG4gICAgfSk7XG4gICAgdGhpcy5zY3JlZW5MYXlvdXQ9cmVuZGVyQmluZEdyb3VwTGF5b3V0O1xuXG4gICAgdGhpcy5yZW5kZXJCaW5kR3JvdXAgPSB0aGlzLmRldmljZS5jcmVhdGVCaW5kR3JvdXAoe1xuICAgICAgbGFiZWw6IFwiUmVuZGVyIEJpbmQgR3JvdXBcIixcbiAgICAgIGxheW91dDogcmVuZGVyQmluZEdyb3VwTGF5b3V0LFxuICAgICAgZW50cmllczogW1xuICAgICAgICB7IGJpbmRpbmc6IDAsIHJlc291cmNlOiBzY3JlZW5TYW1wbGVyIH0sXG4gICAgICAgIHsgYmluZGluZzogMSwgcmVzb3VyY2U6IHRoaXMuaW50ZXJtZWRpYXRlVGV4dHVyZS5jcmVhdGVWaWV3KCkgfSxcbiAgICAgIF0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnJlbmRlclBpcGVsaW5lID0gdGhpcy5kZXZpY2UuY3JlYXRlUmVuZGVyUGlwZWxpbmUoe1xuICAgICAgbGFiZWw6IFwiUmVuZGVyIFBpcGVsaW5lXCIsXG4gICAgICBsYXlvdXQ6IHRoaXMuZGV2aWNlLmNyZWF0ZVBpcGVsaW5lTGF5b3V0KHtcbiAgICAgICAgYmluZEdyb3VwTGF5b3V0czogW3RoaXMuZGV2aWNlLmNyZWF0ZUJpbmRHcm91cExheW91dCh7IGVudHJpZXM6IFtdIH0pLCByZW5kZXJCaW5kR3JvdXBMYXlvdXRdLFxuICAgICAgfSksXG4gICAgICB2ZXJ0ZXg6IHtcbiAgICAgICAgbW9kdWxlOiByZW5kZXJTaGFkZXIsXG4gICAgICAgIGVudHJ5UG9pbnQ6IFwidmVydFwiLFxuICAgICAgfSxcbiAgICAgIGZyYWdtZW50OiB7XG4gICAgICAgIG1vZHVsZTogcmVuZGVyU2hhZGVyLFxuICAgICAgICBlbnRyeVBvaW50OiBcImZyYWdcIixcbiAgICAgICAgdGFyZ2V0czogW3sgZm9ybWF0OiB0aGlzLmNhbnZhc0Zvcm1hdCB9XSxcbiAgICAgIH0sXG4gICAgICBwcmltaXRpdmU6IHtcbiAgICAgICAgdG9wb2xvZ3k6IFwidHJpYW5nbGUtbGlzdFwiLFxuICAgICAgfSxcbiAgICB9KTtcbiAgICBpZihkZXZpY2UuZmVhdHVyZXMuaGFzKFwidGltZXN0YW1wLXF1ZXJ5XCIpKXtcbiAgICAgIHRoaXMudGltaW5nPXtxdWVyeTpkZXZpY2UuY3JlYXRlUXVlcnlTZXQoe3R5cGU6XCJ0aW1lc3RhbXBcIixjb3VudDoyfSksXG4gICAgICAgIHJlc29sdmU6ZGV2aWNlLmNyZWF0ZUJ1ZmZlcih7c2l6ZToyNTYsdXNhZ2U6R1BVQnVmZmVyVXNhZ2UuUVVFUllfUkVTT0xWRXxHUFVCdWZmZXJVc2FnZS5DT1BZX1NSQ30pLFxuICAgICAgICByZWFkOmRldmljZS5jcmVhdGVCdWZmZXIoe3NpemU6MTYsdXNhZ2U6R1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1R8R1BVQnVmZmVyVXNhZ2UuTUFQX1JFQUR9KSxidXN5OmZhbHNlLGZyYW1lczowfTtcbiAgICB9XG4gIH1cblxuICBzZXRGaWxhbWVudExheWVycyhsYXllcnM6e2J1ZmZlcjpHUFVCdWZmZXI7Y291bnQ6bnVtYmVyfVtdLG1lbWJyYW5lczp7YnVmZmVyOkdQVUJ1ZmZlcjtjb3VudDpudW1iZXI7bnVjbGV1czpudW1iZXI7dmlzaWJsZTooKT0+Ym9vbGVhbn1bXT1bXSl7XG4gICAgY29uc3QgZGV2aWNlPXRoaXMuZGV2aWNlO1xuICAgIGNvbnN0IG1vZHVsZT1kZXZpY2UuY3JlYXRlU2hhZGVyTW9kdWxlKHtjb2RlOmZpbGFtZW50Q29kZX0pO1xuICAgIGNvbnN0IHBpcGVsaW5lPShjb3J0ZXg6bnVtYmVyKT0+ZGV2aWNlLmNyZWF0ZVJlbmRlclBpcGVsaW5lKHtcbiAgICAgIGxheW91dDpcImF1dG9cIix2ZXJ0ZXg6e21vZHVsZSxlbnRyeVBvaW50OlwidmVydGV4XCIsY29uc3RhbnRzOntjb3J0ZXh9fSxmcmFnbWVudDp7bW9kdWxlLGVudHJ5UG9pbnQ6XCJmcmFnbWVudFwiLGNvbnN0YW50czp7Y29ydGV4fSxcbiAgICAgICAgdGFyZ2V0czpbe2Zvcm1hdDpcInJnYmE4dW5vcm1cIixibGVuZDp7Y29sb3I6e3NyY0ZhY3RvcjpcIm9uZS1taW51cy1kc3RcIixkc3RGYWN0b3I6XCJvbmVcIixvcGVyYXRpb246XCJhZGRcIn0sXG4gICAgICAgICAgYWxwaGE6e3NyY0ZhY3RvcjpcInplcm9cIixkc3RGYWN0b3I6XCJvbmVcIixvcGVyYXRpb246XCJhZGRcIn19fV19LFxuICAgICAgcHJpbWl0aXZlOnt0b3BvbG9neTpcInRyaWFuZ2xlLWxpc3RcIn19KTtcbiAgICB0aGlzLmZpbGFtZW50UGlwZWxpbmU9cGlwZWxpbmUoMCk7XG4gICAgdGhpcy5jb3J0ZXhQaXBlbGluZT1waXBlbGluZSgxKTtcbiAgICBjb25zdCBudWNsZWFyPWRldmljZS5jcmVhdGVTaGFkZXJNb2R1bGUoe2NvZGU6bnVjbGVhckNvZGV9KTtcbiAgICB0aGlzLm51Y2xlYXJQaXBlbGluZT1kZXZpY2UuY3JlYXRlUmVuZGVyUGlwZWxpbmUoe2xheW91dDpcImF1dG9cIix2ZXJ0ZXg6e21vZHVsZTpudWNsZWFyLGVudHJ5UG9pbnQ6XCJ2ZXJ0ZXhcIn0sXG4gICAgICBmcmFnbWVudDp7bW9kdWxlOm51Y2xlYXIsZW50cnlQb2ludDpcImZyYWdtZW50XCIsdGFyZ2V0czpbe2Zvcm1hdDpcInJnYmE4dW5vcm1cIixibGVuZDp7XG4gICAgICAgIGNvbG9yOntzcmNGYWN0b3I6XCJvbmVcIixkc3RGYWN0b3I6XCJvbmVcIn0sYWxwaGE6e3NyY0ZhY3RvcjpcInplcm9cIixkc3RGYWN0b3I6XCJvbmVcIn19fV19LHByaW1pdGl2ZTp7dG9wb2xvZ3k6XCJ0cmlhbmdsZS1saXN0XCJ9fSk7XG4gICAgdGhpcy5maWxhbWVudE91dHB1dD1kZXZpY2UuY3JlYXRlQnVmZmVyKHtzaXplOjE2LHVzYWdlOkdQVUJ1ZmZlclVzYWdlLlVOSUZPUk18R1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1R9KTtcbiAgICB0aGlzLmZpbGFtZW50R3JvdXBzPWxheWVycy5tYXAobGF5ZXI9Pih7Y291bnQ6bGF5ZXIuY291bnQsZ3JvdXA6ZGV2aWNlLmNyZWF0ZUJpbmRHcm91cCh7XG4gICAgICBsYXlvdXQ6dGhpcy5maWxhbWVudFBpcGVsaW5lIS5nZXRCaW5kR3JvdXBMYXlvdXQoMCksZW50cmllczpbXG4gICAgICAgIHtiaW5kaW5nOjAscmVzb3VyY2U6e2J1ZmZlcjpsYXllci5idWZmZXJ9fSx7YmluZGluZzoxLHJlc291cmNlOntidWZmZXI6dGhpcy52aWV3QnVmZmVyfX0sXG4gICAgICAgIHtiaW5kaW5nOjIscmVzb3VyY2U6e2J1ZmZlcjp0aGlzLmZpbGFtZW50T3V0cHV0IX19XX0pfSkpO1xuICAgIHRoaXMuY29ydGV4R3JvdXBzPW1lbWJyYW5lcy5tYXAobGF5ZXI9Pih7Li4ubGF5ZXIsZ3JvdXA6ZGV2aWNlLmNyZWF0ZUJpbmRHcm91cCh7XG4gICAgICBsYXlvdXQ6dGhpcy5jb3J0ZXhQaXBlbGluZSEuZ2V0QmluZEdyb3VwTGF5b3V0KDApLGVudHJpZXM6W1xuICAgICAgICB7YmluZGluZzowLHJlc291cmNlOntidWZmZXI6bGF5ZXIuYnVmZmVyfX0se2JpbmRpbmc6MSxyZXNvdXJjZTp7YnVmZmVyOnRoaXMudmlld0J1ZmZlcn19LFxuICAgICAgICB7YmluZGluZzoyLHJlc291cmNlOntidWZmZXI6dGhpcy5maWxhbWVudE91dHB1dCF9fV19KX0pKTtcbiAgICB0aGlzLm51Y2xlYXJHcm91cHM9bWVtYnJhbmVzLmZpbHRlcihtPT5tLm51Y2xldXM+MCkubWFwKG09Pih7Zmlyc3Q6bS5jb3VudC1tLm51Y2xldXMsY291bnQ6bS5udWNsZXVzLHZpc2libGU6bS52aXNpYmxlLFxuICAgICAgZ3JvdXA6ZGV2aWNlLmNyZWF0ZUJpbmRHcm91cCh7bGF5b3V0OnRoaXMubnVjbGVhclBpcGVsaW5lIS5nZXRCaW5kR3JvdXBMYXlvdXQoMCksZW50cmllczpbXG4gICAgICAgIHtiaW5kaW5nOjAscmVzb3VyY2U6e2J1ZmZlcjptLmJ1ZmZlcn19LHtiaW5kaW5nOjEscmVzb3VyY2U6e2J1ZmZlcjp0aGlzLnZpZXdCdWZmZXJ9fSxcbiAgICAgICAge2JpbmRpbmc6MixyZXNvdXJjZTp7YnVmZmVyOnRoaXMuZmlsYW1lbnRPdXRwdXQhfX1dfSl9KSk7XG4gIH1cblxuICBzZXRNZWNoYW5pY2FsTGlua3MobW90b3JzOm51bWJlcixsYXllcnM6e2FjdGluOkdQVUJ1ZmZlcjttZW1icmFuZTpHUFVCdWZmZXI7bGlua3M6R1BVQnVmZmVyO3BsYXNtYTpudW1iZXI7dmlzaWJsZTooKT0+Ym9vbGVhbn1bXSl7XG4gICAgY29uc3QgZD10aGlzLmRldmljZSxtb2R1bGU9ZC5jcmVhdGVTaGFkZXJNb2R1bGUoe2NvZGU6bGlua0NvZGV9KTtcbiAgICB0aGlzLmxpbmtQaXBlbGluZT1kLmNyZWF0ZVJlbmRlclBpcGVsaW5lKHtsYXlvdXQ6XCJhdXRvXCIsdmVydGV4Onttb2R1bGUsZW50cnlQb2ludDpcInZlcnRleFwiLGNvbnN0YW50czp7bW90b3JzfX0sXG4gICAgICBmcmFnbWVudDp7bW9kdWxlLGVudHJ5UG9pbnQ6XCJmcmFnbWVudFwiLHRhcmdldHM6W3tmb3JtYXQ6XCJyZ2JhOHVub3JtXCIsYmxlbmQ6e1xuICAgICAgICBjb2xvcjp7c3JjRmFjdG9yOlwib25lLW1pbnVzLWRzdFwiLGRzdEZhY3RvcjpcIm9uZVwifSxhbHBoYTp7c3JjRmFjdG9yOlwiemVyb1wiLGRzdEZhY3RvcjpcIm9uZVwifX19XX0scHJpbWl0aXZlOnt0b3BvbG9neTpcInRyaWFuZ2xlLWxpc3RcIn19KTtcbiAgICB0aGlzLmxpbmtHcm91cHM9bGF5ZXJzLm1hcChsPT4oe3Zpc2libGU6bC52aXNpYmxlLGNvdW50Om1vdG9ycytsLnBsYXNtYSxncm91cDpkLmNyZWF0ZUJpbmRHcm91cCh7XG4gICAgICBsYXlvdXQ6dGhpcy5saW5rUGlwZWxpbmUhLmdldEJpbmRHcm91cExheW91dCgwKSxlbnRyaWVzOltsLmFjdGluLGwubWVtYnJhbmUsbC5saW5rcyx0aGlzLnZpZXdCdWZmZXIsdGhpcy5maWxhbWVudE91dHB1dCFdXG4gICAgICAgIC5tYXAoKGJ1ZmZlcixiaW5kaW5nKT0+KHtiaW5kaW5nLHJlc291cmNlOntidWZmZXJ9fSkpfSl9KSk7XG4gIH1cblxuICAvLyBPcHRpY2FsIHBpeGVscyBvbmx5LiBObyB3b3JsZCBncmlkLCBwYXJ0aWNsZXMsIHJlYWN0aW9uIG9yIHNvbHZlciBidWRnZXQgY2hhbmdlcy5cbiAgcmVzaXplT3V0cHV0KHdpZHRoOm51bWJlcixoZWlnaHQ6bnVtYmVyKXtcbiAgICB3aWR0aD1NYXRoLm1heCgxMjgsTWF0aC5yb3VuZCh3aWR0aCkpO2hlaWdodD1NYXRoLm1heCgxMjgsTWF0aC5yb3VuZChoZWlnaHQpKTtcbiAgICBpZih3aWR0aD09PXRoaXMub3V0cHV0LndpZHRoJiZoZWlnaHQ9PT10aGlzLm91dHB1dC5oZWlnaHQpcmV0dXJuO1xuICAgIGNvbnN0IG9sZD10aGlzLmludGVybWVkaWF0ZVRleHR1cmU7XG4gICAgdGhpcy5vdXRwdXQ9e3dpZHRoLGhlaWdodH07dGhpcy5PVVRQVVRfV09SS0dST1VQX0NPVU5UPVtNYXRoLmNlaWwod2lkdGgvMTYpLE1hdGguY2VpbChoZWlnaHQvMTYpXTtcbiAgICB0aGlzLmludGVybWVkaWF0ZVRleHR1cmU9dGhpcy5kZXZpY2UuY3JlYXRlVGV4dHVyZSh7c2l6ZTpbd2lkdGgsaGVpZ2h0XSxmb3JtYXQ6XCJyZ2JhOHVub3JtXCIsXG4gICAgICB1c2FnZTpHUFVUZXh0dXJlVXNhZ2UuU1RPUkFHRV9CSU5ESU5HfEdQVVRleHR1cmVVc2FnZS5URVhUVVJFX0JJTkRJTkd8R1BVVGV4dHVyZVVzYWdlLkNPUFlfU1JDfEdQVVRleHR1cmVVc2FnZS5SRU5ERVJfQVRUQUNITUVOVH0pO1xuICAgIHRoaXMucG9zdEVudHJpZXM9dGhpcy5wb3N0RW50cmllcy5tYXAoZT0+ZS5iaW5kaW5nPT09MTA/e2JpbmRpbmc6MTAscmVzb3VyY2U6dGhpcy5pbnRlcm1lZGlhdGVUZXh0dXJlLmNyZWF0ZVZpZXcoKX06ZSk7XG4gICAgdGhpcy5iaW5kR3JvdXBQb3N0UHJvY2Vzcz10aGlzLmRldmljZS5jcmVhdGVCaW5kR3JvdXAoe2xheW91dDp0aGlzLnBvc3RMYXlvdXQsZW50cmllczp0aGlzLnBvc3RFbnRyaWVzfSk7XG4gICAgdGhpcy5yZW5kZXJCaW5kR3JvdXA9dGhpcy5kZXZpY2UuY3JlYXRlQmluZEdyb3VwKHtsYXlvdXQ6dGhpcy5zY3JlZW5MYXlvdXQsZW50cmllczpbXG4gICAgICB7YmluZGluZzowLHJlc291cmNlOnRoaXMuc2NyZWVuU2FtcGxlcn0se2JpbmRpbmc6MSxyZXNvdXJjZTp0aGlzLmludGVybWVkaWF0ZVRleHR1cmUuY3JlYXRlVmlldygpfV19KTtcbiAgICBvbGQuZGVzdHJveSgpO1xuICB9XG5cbiAgY3JlYXRlU3BlY2ltZW5CaW5kaW5ncyhlbnRyaWVzOiBHUFVCaW5kR3JvdXBFbnRyeVtdLCBnZW9tZXRyeTogR1BVQnVmZmVyQmluZGluZywgb3V0cHV0OiBHUFVUZXh0dXJlVmlldykge1xuICAgIHJldHVybiB0aGlzLmRldmljZS5jcmVhdGVCaW5kR3JvdXAoe1xuICAgICAgbGF5b3V0OiB0aGlzLnNwZWNpbWVuTGF5b3V0LFxuICAgICAgZW50cmllczogWy4uLmVudHJpZXMsIHsgYmluZGluZzogMTMsIHJlc291cmNlOiBnZW9tZXRyeSB9LCB7IGJpbmRpbmc6IDE2LCByZXNvdXJjZTogb3V0cHV0IH1dLFxuICAgIH0pO1xuICB9XG4gIGVuY29kZVNwZWNpbWVuKGVuY29kZXI6IEdQVUNvbW1hbmRFbmNvZGVyLCBncm91cDogR1BVQmluZEdyb3VwKSB7XG4gICAgY29uc3QgcGFzcyA9IGVuY29kZXIuYmVnaW5Db21wdXRlUGFzcygpO1xuICAgIHBhc3Muc2V0UGlwZWxpbmUodGhpcy5zcGVjaW1lblBpcGVsaW5lKTtcbiAgICBwYXNzLnNldEJpbmRHcm91cCgwLCBncm91cCk7XG4gICAgcGFzcy5kaXNwYXRjaFdvcmtncm91cHMoLi4udGhpcy5URVhUVVJFX1dPUktHUk9VUF9DT1VOVCk7XG4gICAgcGFzcy5lbmQoKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoY2FudmFzQ29udGV4dDogR1BVQ2FudmFzQ29udGV4dCwgcXVlcnlTZXQ/OiBHUFVRdWVyeVNldCwgcmVzb2x2ZUJ1ZmZlcj86IEdQVUJ1ZmZlciwgcmVzdWx0QnVmZmVyPzogR1BVQnVmZmVyKSB7XG4gICAgLy8gVGhlIHNhbWUgZ2xpZGUgYXQgYW55IGZyYW1lIHJhdGUuXG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCksXG4gICAgICBlYXNlID0gMSAtIE1hdGguZXhwKC1NYXRoLm1pbigwLjI1LCBNYXRoLm1heCgwLjAwMSwgKG5vdyAtIHRoaXMucmVuZGVyZWQpIC8gMTAwMCkpIC8gdGhpcy52aWV3LmdsaWRlKTtcbiAgICB0aGlzLnJlbmRlcmVkID0gbm93O1xuICAgIGlmICh0aGlzLnZpZXcubW9kZSAmJiB0aGlzLnZpZXcuYXV0b0ZpdCkgdGhpcy52aWV3Lnpvb20gKz0gZWFzZSAqICh0aGlzLmZpdHRlZFpvb20oKSAtIHRoaXMudmlldy56b29tKTtcbiAgICBpZiAodGhpcy52aWV3Lm1vZGUgJiYgdGhpcy52aWV3LmZvbGxvdykge1xuICAgICAgdGhpcy5jYW1lcmEueCArPSBlYXNlICogKHRoaXMuY2FtZXJhVGFyZ2V0LnggLSB0aGlzLmNhbWVyYS54KTtcbiAgICAgIHRoaXMuY2FtZXJhLnkgKz0gZWFzZSAqICh0aGlzLmNhbWVyYVRhcmdldC55IC0gdGhpcy5jYW1lcmEueSk7XG4gICAgfVxuICAgIGNvbnN0IHZpZXdEYXRhID0gbmV3IEFycmF5QnVmZmVyKDgwKSxcbiAgICAgIGYgPSBuZXcgRmxvYXQzMkFycmF5KHZpZXdEYXRhKSxcbiAgICAgIHUgPSBuZXcgVWludDMyQXJyYXkodmlld0RhdGEpO1xuICAgIGYuc2V0KFt0aGlzLmNhbWVyYS54LCB0aGlzLmNhbWVyYS55LCB0aGlzLnZpZXcuem9vbV0pO1xuICAgIHVbM10gPSB0aGlzLnZpZXcubW9kZTtcbiAgICBmLnNldChbdGhpcy52aWV3LmZvY3VzLCB0aGlzLnZpZXcuY29udHJhc3QsIHRoaXMudmlldy5jaHJvbWEsIHRoaXMudmlldy5ncmFpbl0sIDQpO1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5vdXRwdXRTY2FsZSgpO1xuICAgIGYuc2V0KFtzY2FsZS54LCBzY2FsZS55LCB0aGlzLnZpZXcucHJleVN0YWluLCB0aGlzLnZpZXcuc2NlbnQsIHRoaXMudmlldy5kaXNoLCB0aGlzLnZpZXcuY3l0b3BsYXNtXSwgOCk7XG4gICAgdVsxNF09dGhpcy52aWV3Lm9wdGljYWw7dVsxNV09dGhpcy52aWV3LmNoYW5uZWw7XG4gICAgdVsxNl09dGhpcy5maWxhbWVudERldGFpbCYmdGhpcy5maWxhbWVudEdyb3Vwcy5sZW5ndGg+MD8xOjA7XG4gICAgdGhpcy5kZXZpY2UucXVldWUud3JpdGVCdWZmZXIodGhpcy52aWV3QnVmZmVyLCAwLCB2aWV3RGF0YSk7XG4gICAgY29uc3QgY29tbWFuZEVuY29kZXIgPSB0aGlzLmRldmljZS5jcmVhdGVDb21tYW5kRW5jb2RlcigpO1xuXG4gICAgaWYgKHRoaXMudmlldy5tb2RlICYmIHRoaXMucHJlcGFyZXNTcGVjaW1lbikge1xuICAgICAgY29uc3Qgc3BlY2ltZW5QYXNzID0gY29tbWFuZEVuY29kZXIuYmVnaW5Db21wdXRlUGFzcygpO1xuICAgICAgc3BlY2ltZW5QYXNzLnNldFBpcGVsaW5lKHRoaXMuc3BlY2ltZW5QaXBlbGluZSk7XG4gICAgICBzcGVjaW1lblBhc3Muc2V0QmluZEdyb3VwKDAsIHRoaXMuc3BlY2ltZW5CaW5kR3JvdXApO1xuICAgICAgc3BlY2ltZW5QYXNzLmRpc3BhdGNoV29ya2dyb3VwcyguLi50aGlzLlRFWFRVUkVfV09SS0dST1VQX0NPVU5UKTtcbiAgICAgIHNwZWNpbWVuUGFzcy5lbmQoKTtcbiAgICB9XG5cbiAgICAvLyAxLiBNYWluIGNvbXB1dGUgcmVuZGVyIHBhc3NcbiAgICBjb25zdCBkcmF3RmlsYW1lbnRzPSEhdVsxNl0mJnRoaXMudmlldy5vcHRpY2FsPT09MSYmKHRoaXMudmlldy5jaGFubmVsPT09MHx8dGhpcy52aWV3LmNoYW5uZWw9PT0yKTtcbiAgICBjb25zdCB0aW1pbmc9dGhpcy50aW1pbmcsbWVhc3VyZT0hIXRpbWluZyYmIXRpbWluZy5idXN5JiYrK3RpbWluZy5mcmFtZXMlNjA9PT0wO1xuICAgIGNvbnN0IHBhc3NDb21wdXRlID0gY29tbWFuZEVuY29kZXIuYmVnaW5Db21wdXRlUGFzcyhtZWFzdXJlP3t0aW1lc3RhbXBXcml0ZXM6e1xuICAgICAgcXVlcnlTZXQ6dGltaW5nIS5xdWVyeSxiZWdpbm5pbmdPZlBhc3NXcml0ZUluZGV4OjAsLi4uKGRyYXdGaWxhbWVudHM/e306e2VuZE9mUGFzc1dyaXRlSW5kZXg6MX0pfX06e30pO1xuICAgIHBhc3NDb21wdXRlLnNldFBpcGVsaW5lKHRoaXMuY29tcHV0ZVJlbmRlclBpcGVsaW5lKTtcbiAgICBwYXNzQ29tcHV0ZS5zZXRCaW5kR3JvdXAoMCwgdGhpcy5iaW5kR3JvdXBQb3N0UHJvY2Vzcyk7XG4gICAgcGFzc0NvbXB1dGUuZGlzcGF0Y2hXb3JrZ3JvdXBzKC4uLnRoaXMuT1VUUFVUX1dPUktHUk9VUF9DT1VOVCk7XG4gICAgcGFzc0NvbXB1dGUuZW5kKCk7XG5cbiAgICBpZihkcmF3RmlsYW1lbnRzKXtcbiAgICAgIHRoaXMuZGV2aWNlLnF1ZXVlLndyaXRlQnVmZmVyKHRoaXMuZmlsYW1lbnRPdXRwdXQhLDAsbmV3IEZsb2F0MzJBcnJheShbdGhpcy5vdXRwdXQud2lkdGgsdGhpcy5vdXRwdXQuaGVpZ2h0LDAsMF0pKTtcbiAgICAgIGNvbnN0IGRldGFpbD1jb21tYW5kRW5jb2Rlci5iZWdpblJlbmRlclBhc3Moey4uLihtZWFzdXJlP3t0aW1lc3RhbXBXcml0ZXM6e1xuICAgICAgICBxdWVyeVNldDp0aW1pbmchLnF1ZXJ5LGVuZE9mUGFzc1dyaXRlSW5kZXg6MX19Ont9KSxjb2xvckF0dGFjaG1lbnRzOlt7XG4gICAgICAgIHZpZXc6dGhpcy5pbnRlcm1lZGlhdGVUZXh0dXJlLmNyZWF0ZVZpZXcoKSxsb2FkT3A6XCJsb2FkXCIsc3RvcmVPcDpcInN0b3JlXCJ9XX0pO1xuICAgICAgaWYodGhpcy52aWV3LmNoYW5uZWw9PT0wKXtkZXRhaWwuc2V0UGlwZWxpbmUodGhpcy5udWNsZWFyUGlwZWxpbmUhKTtcbiAgICAgICAgZm9yKGNvbnN0IG4gb2YgdGhpcy5udWNsZWFyR3JvdXBzKWlmKG4udmlzaWJsZSgpKXtkZXRhaWwuc2V0QmluZEdyb3VwKDAsbi5ncm91cCk7ZGV0YWlsLmRyYXcoNiwxLDYqbi5jb3VudCxuLmZpcnN0KTt9fVxuICAgICAgZGV0YWlsLnNldFBpcGVsaW5lKHRoaXMuZmlsYW1lbnRQaXBlbGluZSEpO1xuICAgICAgZm9yKGNvbnN0IGxheWVyIG9mIHRoaXMuZmlsYW1lbnRHcm91cHMpe2RldGFpbC5zZXRCaW5kR3JvdXAoMCxsYXllci5ncm91cCk7ZGV0YWlsLmRyYXcoNixsYXllci5jb3VudCk7fVxuICAgICAgaWYodGhpcy52aWV3LmNoYW5uZWw9PT0wICYmIHRoaXMubGlua1BpcGVsaW5lICYmIHRoaXMubGlua0RldGFpbCl7XG4gICAgICAgIGRldGFpbC5zZXRQaXBlbGluZSh0aGlzLmxpbmtQaXBlbGluZSk7XG4gICAgICAgIGZvcihjb25zdCBsYXllciBvZiB0aGlzLmxpbmtHcm91cHMpaWYobGF5ZXIudmlzaWJsZSgpKXtkZXRhaWwuc2V0QmluZEdyb3VwKDAsbGF5ZXIuZ3JvdXApO2RldGFpbC5kcmF3KDYsbGF5ZXIuY291bnQpO31cbiAgICAgIH1cbiAgICAgIGlmKHRoaXMudmlldy5jaGFubmVsPT09MCl7ZGV0YWlsLnNldFBpcGVsaW5lKHRoaXMuY29ydGV4UGlwZWxpbmUhKTtcbiAgICAgICAgZm9yKGNvbnN0IGxheWVyIG9mIHRoaXMuY29ydGV4R3JvdXBzKWlmKGxheWVyLnZpc2libGUoKSl7ZGV0YWlsLnNldEJpbmRHcm91cCgwLGxheWVyLmdyb3VwKTtkZXRhaWwuZHJhdyg2LGxheWVyLmNvdW50KTt9fVxuICAgICAgZGV0YWlsLmVuZCgpO1xuICAgIH1cblxuICAgIC8vIDIuIE1haW4gcmVuZGVyIHBhc3NcbiAgICBjb25zdCByZW5kZXJQYXNzID0gY29tbWFuZEVuY29kZXIuYmVnaW5SZW5kZXJQYXNzKHtcbiAgICAgIGNvbG9yQXR0YWNobWVudHM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHZpZXc6IGNhbnZhc0NvbnRleHQuZ2V0Q3VycmVudFRleHR1cmUoKS5jcmVhdGVWaWV3KCksXG4gICAgICAgICAgbG9hZE9wOiBcImNsZWFyXCIsXG4gICAgICAgICAgY2xlYXJWYWx1ZTogeyByOiAwLCBnOiAwLCBiOiAwLCBhOiAxIH0sXG4gICAgICAgICAgc3RvcmVPcDogXCJzdG9yZVwiLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9KTtcbiAgICByZW5kZXJQYXNzLnNldFBpcGVsaW5lKHRoaXMucmVuZGVyUGlwZWxpbmUpO1xuICAgIHJlbmRlclBhc3Muc2V0QmluZEdyb3VwKDEsIHRoaXMucmVuZGVyQmluZEdyb3VwKTtcbiAgICByZW5kZXJQYXNzLmRyYXcoNiwgMSwgMCwgMCk7XG4gICAgcmVuZGVyUGFzcy5lbmQoKTtcbiAgICBpZihtZWFzdXJlKXtcbiAgICAgIGNvbW1hbmRFbmNvZGVyLnJlc29sdmVRdWVyeVNldCh0aW1pbmchLnF1ZXJ5LDAsMix0aW1pbmchLnJlc29sdmUsMCk7XG4gICAgICBjb21tYW5kRW5jb2Rlci5jb3B5QnVmZmVyVG9CdWZmZXIodGltaW5nIS5yZXNvbHZlLDAsdGltaW5nIS5yZWFkLDAsMTYpO1xuICAgICAgdGltaW5nIS5idXN5PXRydWU7XG4gICAgfVxuICAgIHRoaXMuZGV2aWNlLnF1ZXVlLnN1Ym1pdChbY29tbWFuZEVuY29kZXIuZmluaXNoKCldKTtcbiAgICBpZihtZWFzdXJlKXtcbiAgICAgIHRpbWluZyEucmVhZC5tYXBBc3luYyhHUFVNYXBNb2RlLlJFQUQpLnRoZW4oKCk9PntcbiAgICAgICAgY29uc3QgdmFsdWVzPW5ldyBCaWdVaW50NjRBcnJheSh0aW1pbmchLnJlYWQuZ2V0TWFwcGVkUmFuZ2UoKSk7XG4gICAgICAgIGNvbnN0IG1zPU51bWJlcih2YWx1ZXNbMV0tdmFsdWVzWzBdKS8xZTY7XG4gICAgICAgIHRoaXMub3B0aWNhbEdwdU1zPXRoaXMub3B0aWNhbEdwdU1zPT09bnVsbD9tczowLjc1KnRoaXMub3B0aWNhbEdwdU1zKzAuMjUqbXM7XG4gICAgICB9KS5jYXRjaCgoKT0+e30pLmZpbmFsbHkoKCk9PntpZih0aW1pbmchLnJlYWQubWFwU3RhdGU9PT1cIm1hcHBlZFwiKXRpbWluZyEucmVhZC51bm1hcCgpO3RpbWluZyEuYnVzeT1mYWxzZTt9KTtcbiAgICB9XG4gIH1cblxuICAvLyBUaGUgcmVuZGVyZWQgaW1hZ2UgYXMgcGl4ZWxzLCByZWFkIGJhY2sgZnJvbSB0aGUgR1BVLiBVbmxpa2UgZHJhd2luZyB0aGUgY2FudmFzIGludG9cbiAgLy8gYW5vdGhlciBjYW52YXMsIHRoaXMgZG9lcyBub3QgZGVwZW5kIG9uIGhvdyB0aGUgYnJvd3NlciBwcmVzZW50cyBXZWJHUFUgY2FudmFzZXMuXG4gIGFzeW5jIHJlYWRQaXhlbHMoKSB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLm91dHB1dCxcbiAgICAgIGJ5dGVzUGVyUm93ID0gTWF0aC5jZWlsKCh3aWR0aCAqIDQpIC8gMjU2KSAqIDI1NixcbiAgICAgIHN0YWdpbmcgPSB0aGlzLmRldmljZS5jcmVhdGVCdWZmZXIoeyBzaXplOiBieXRlc1BlclJvdyAqIGhlaWdodCwgdXNhZ2U6IEdQVUJ1ZmZlclVzYWdlLkNPUFlfRFNUIHwgR1BVQnVmZmVyVXNhZ2UuTUFQX1JFQUQgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGVuY29kZXIgPSB0aGlzLmRldmljZS5jcmVhdGVDb21tYW5kRW5jb2RlcigpO1xuICAgICAgZW5jb2Rlci5jb3B5VGV4dHVyZVRvQnVmZmVyKHsgdGV4dHVyZTogdGhpcy5pbnRlcm1lZGlhdGVUZXh0dXJlIH0sIHsgYnVmZmVyOiBzdGFnaW5nLCBieXRlc1BlclJvdyB9LCBbd2lkdGgsIGhlaWdodF0pO1xuICAgICAgdGhpcy5kZXZpY2UucXVldWUuc3VibWl0KFtlbmNvZGVyLmZpbmlzaCgpXSk7XG4gICAgICBhd2FpdCBzdGFnaW5nLm1hcEFzeW5jKEdQVU1hcE1vZGUuUkVBRCk7XG4gICAgICBjb25zdCBwYWRkZWQgPSBuZXcgVWludDhBcnJheShzdGFnaW5nLmdldE1hcHBlZFJhbmdlKCkpLFxuICAgICAgICBkYXRhID0gbmV3IFVpbnQ4Q2xhbXBlZEFycmF5KHdpZHRoICogaGVpZ2h0ICogNCk7XG4gICAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGhlaWdodDsgeSsrKSBkYXRhLnNldChwYWRkZWQuc3ViYXJyYXkoeSAqIGJ5dGVzUGVyUm93LCB5ICogYnl0ZXNQZXJSb3cgKyB3aWR0aCAqIDQpLCB5ICogd2lkdGggKiA0KTtcbiAgICAgIHJldHVybiBuZXcgSW1hZ2VEYXRhKGRhdGEsIHdpZHRoLCBoZWlnaHQpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBzdGFnaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gIH1cbn1cbiIsIi8vIEFjdHVhbCBHUFUgY2hlY2tzIGZvciBzZWxlY3RpdmUgcmVuZXdhbCwgZ2VudWluZSB0ZXRoZXIgZHdlbGwsIGFuZCBhIHBvbGFyaXR5XG4vLyBkaXJlY3Rpb24gdGhhdCBzdXJ2aXZlcyB0cmFuc2xhdGlvbi4gRnJlc2ggZml4dHVyZSBwYWdlcyBvbmx5LlxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHRlc3RSZW5ld2FsKFxuICBkZXZpY2U6IEdQVURldmljZSxcbiAgYnVmZmVyczogeyBhY3RpbjogR1BVQnVmZmVyOyBtZW1icmFuZTogR1BVQnVmZmVyOyBsaW5rczogR1BVQnVmZmVyOyBzbmFwc2hvdDogR1BVQnVmZmVyIH0sXG4gIGNvdW50czogeyBhY3RpbjogbnVtYmVyOyBtZW1icmFuZTogbnVtYmVyIH0sXG4gIGNvbmZpZ3VyZTogKHZhbHVlczogUmVjb3JkPHN0cmluZywgbnVtYmVyPikgPT4gdm9pZCxcbiAgZGlzcGF0Y2g6IChraW5kOiBcInBvbGFyaXR5XCIgfCBcInR1cm5vdmVyXCIgfCBcInRldGhlclwiIHwgXCJtb3RvclwiLCByZXBlYXRzPzogbnVtYmVyKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgY2hlY2tzOiB7IG5hbWU6IHN0cmluZzsgcGFzc2VkOiBib29sZWFuIH1bXSA9IFtdO1xuICBjb25zdCBhc3NlcnQgPSAobmFtZTogc3RyaW5nLCBwYXNzZWQ6IGJvb2xlYW4pID0+IHtcbiAgICBjaGVja3MucHVzaCh7IG5hbWUsIHBhc3NlZCB9KTtcbiAgICBpZiAoIXBhc3NlZCkgdGhyb3cgRXJyb3IoYFJlbmV3YWwgZml4dHVyZSBmYWlsZWQ6ICR7bmFtZX1gKTtcbiAgfTtcbiAgY29uc3QgcmVhZCA9IGFzeW5jIChidWZmZXI6IEdQVUJ1ZmZlciwgb2Zmc2V0ID0gMCwgc2l6ZSA9IGJ1ZmZlci5zaXplKSA9PiB7XG4gICAgY29uc3Qgc3RhZ2UgPSBkZXZpY2UuY3JlYXRlQnVmZmVyKHsgc2l6ZSwgdXNhZ2U6IEdQVUJ1ZmZlclVzYWdlLkNPUFlfRFNUIHwgR1BVQnVmZmVyVXNhZ2UuTUFQX1JFQUQgfSk7XG4gICAgY29uc3QgZSA9IGRldmljZS5jcmVhdGVDb21tYW5kRW5jb2RlcigpO1xuICAgIGUuY29weUJ1ZmZlclRvQnVmZmVyKGJ1ZmZlciwgb2Zmc2V0LCBzdGFnZSwgMCwgc2l6ZSk7XG4gICAgZGV2aWNlLnF1ZXVlLnN1Ym1pdChbZS5maW5pc2goKV0pO1xuICAgIGF3YWl0IHN0YWdlLm1hcEFzeW5jKEdQVU1hcE1vZGUuUkVBRCk7XG4gICAgY29uc3QgZGF0YSA9IHN0YWdlLmdldE1hcHBlZFJhbmdlKCkuc2xpY2UoMCk7XG4gICAgc3RhZ2UudW5tYXAoKTtcbiAgICBzdGFnZS5kZXN0cm95KCk7XG4gICAgcmV0dXJuIGRhdGE7XG4gIH07XG4gIGZ1bmN0aW9uIG1lbWJyYW5lKHNoaWZ0ID0gMCwgYXRDb250YWN0ID0gZmFsc2UpIHtcbiAgICBjb25zdCBkYXRhID0gbmV3IEFycmF5QnVmZmVyKGJ1ZmZlcnMubWVtYnJhbmUuc2l6ZSksXG4gICAgICB1ID0gbmV3IFVpbnQzMkFycmF5KGRhdGEpLFxuICAgICAgZiA9IG5ldyBGbG9hdDMyQXJyYXkoZGF0YSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudHMubWVtYnJhbmU7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoMiAqIE1hdGguUEkgKiBpKSAvIGNvdW50cy5tZW1icmFuZTtcbiAgICAgIHVbaSAqIDEwXSA9IGk7XG4gICAgICB1W2kgKiAxMCArIDZdID0gKGkgKyAxKSAlIGNvdW50cy5tZW1icmFuZTtcbiAgICAgIHVbaSAqIDEwICsgN10gPSAoaSArIGNvdW50cy5tZW1icmFuZSAtIDEpICUgY291bnRzLm1lbWJyYW5lO1xuICAgICAgZltpICogMTAgKyAyXSA9IDUwICsgc2hpZnQgKyA0NSAqIE1hdGguY29zKGFuZ2xlKTtcbiAgICAgIGZbaSAqIDEwICsgM10gPSA1MCArIDQ1ICogTWF0aC5zaW4oYW5nbGUpO1xuICAgICAgZltpICogMTAgKyA4XSA9IGk7XG4gICAgfVxuICAgIGlmIChhdENvbnRhY3QpIHtcbiAgICAgIGZbMl0gPSAxMjtcbiAgICAgIGZbM10gPSA1MDtcbiAgICB9XG4gICAgZGV2aWNlLnF1ZXVlLndyaXRlQnVmZmVyKGJ1ZmZlcnMubWVtYnJhbmUsIDAsIGRhdGEpO1xuICB9XG4gIGZ1bmN0aW9uIGZpbGFtZW50cyhhZ2U6IG51bWJlciwgcG9zaXRpb25zID0gWzEwLCAxNCwgODUsIDg5XSkge1xuICAgIGNvbnN0IGRhdGEgPSBuZXcgQXJyYXlCdWZmZXIoYnVmZmVycy5hY3Rpbi5zaXplKSxcbiAgICAgIHUgPSBuZXcgVWludDMyQXJyYXkoZGF0YSksXG4gICAgICBmID0gbmV3IEZsb2F0MzJBcnJheShkYXRhKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50cy5hY3RpbjsgaSsrKSB1W2kgKiAxMF0gPSB1W2kgKiAxMCArIDZdID0gdVtpICogMTAgKyA3XSA9IGk7XG4gICAgcG9zaXRpb25zLmZvckVhY2goKHgsIGkpID0+IHtcbiAgICAgIHVbaSAqIDEwICsgNl0gPSBpIDwgMiA/IDAgOiAyO1xuICAgICAgdVtpICogMTAgKyA3XSA9IGkgPCAyID8gMSA6IDM7XG4gICAgICBmW2kgKiAxMCArIDJdID0geDtcbiAgICAgIGZbaSAqIDEwICsgM10gPSA1MDtcbiAgICAgIGZbaSAqIDEwICsgNF0gPSAxO1xuICAgICAgZltpICogMTAgKyA5XSA9IGFnZTtcbiAgICB9KTtcbiAgICBkZXZpY2UucXVldWUud3JpdGVCdWZmZXIoYnVmZmVycy5hY3RpbiwgMCwgZGF0YSk7XG4gICAgcmV0dXJuIGRhdGE7XG4gIH1cbiAgbWVtYnJhbmUoKTtcbiAgZmlsYW1lbnRzKDEwMDApO1xuICBjb25maWd1cmUoeyBwb2xhcml0eU1vZGU6IDAsIGN1ZUVuYWJsZWQ6IDAgfSk7XG4gIGRpc3BhdGNoKFwicG9sYXJpdHlcIik7XG4gIGNvbmZpZ3VyZSh7XG4gICAgcG9sYXJpdHlNb2RlOiAxLFxuICAgIGN1ZUVuYWJsZWQ6IDEsXG4gICAgY3VlWDogMTAwLFxuICAgIGN1ZVk6IDUwLFxuICAgIHBvbGFyaXR5VHVyblJhdGU6IDAuMDIsXG4gICAgcmVhclR1cm5vdmVyOiAxLFxuICAgIHR1cm5vdmVyQWdlOiAxMCxcbiAgICBkaXNjb25uZWN0aW9uUHJvYmFiaWxpdHk6IDAsXG4gICAgZGVicmFuY2hQcm9iYWJpbGl0eTogMCxcbiAgfSk7XG4gIGRpc3BhdGNoKFwicG9sYXJpdHlcIik7XG4gIGRpc3BhdGNoKFwidHVybm92ZXJcIik7XG4gIGxldCB1ID0gbmV3IFVpbnQzMkFycmF5KGF3YWl0IHJlYWQoYnVmZmVycy5hY3RpbikpO1xuICBhc3NlcnQoXCJhZ2VkIHJlYXIgZmlsYW1lbnQgcmV0dXJucyB0byBHLWFjdGluXCIsIHVbNl0gPT09IDAgJiYgdVs3XSA9PT0gMCAmJiB1WzE2XSA9PT0gMSAmJiB1WzE3XSA9PT0gMSk7XG4gIGFzc2VydChcInNhbWUtYWdlZCBmcm9udCBmaWxhbWVudCBpcyBwcm90ZWN0ZWRcIiwgdVsyN10gPT09IDMgJiYgdVszNl0gPT09IDIpO1xuICBjb25zdCBicmFuY2ggPSBmaWxhbWVudHMoMCksXG4gICAgYnUgPSBuZXcgVWludDMyQXJyYXkoYnJhbmNoKSxcbiAgICBiZiA9IG5ldyBGbG9hdDMyQXJyYXkoYnJhbmNoKTtcbiAgYnVbMjZdID0gMDtcbiAgYnVbMjddID0gMjtcbiAgYmZbMjJdID0gMTI7XG4gIGJmWzIzXSA9IDUyO1xuICBiZlsyOV0gPSAxMDAwO1xuICBidVszNl0gPSAzO1xuICBidVszN10gPSAzO1xuICBkZXZpY2UucXVldWUud3JpdGVCdWZmZXIoYnVmZmVycy5hY3RpbiwgMCwgYnJhbmNoKTtcbiAgZGlzcGF0Y2goXCJ0dXJub3ZlclwiKTtcbiAgdSA9IG5ldyBVaW50MzJBcnJheShhd2FpdCByZWFkKGJ1ZmZlcnMuYWN0aW4pKTtcbiAgYXNzZXJ0KFwib2xkIG9uZS1iZWFkIGJyYW5jaCByZXR1cm5zIHRvIHRoZSBzb2x1YmxlIHBvb2xcIiwgdVsyNl0gPT09IDIgJiYgdVsyN10gPT09IDIpO1xuICBhc3NlcnQoXCJicmFuY2ggcmVtb3ZhbCBkb2VzIG5vdCBjdXQgdGhlIG1vdGhlciBmaWxhbWVudFwiLCB1WzddID09PSAxICYmIHVbMTZdID09PSAwKTtcbiAgZmlsYW1lbnRzKDApO1xuICBkaXNwYXRjaChcInR1cm5vdmVyXCIpO1xuICB1ID0gbmV3IFVpbnQzMkFycmF5KGF3YWl0IHJlYWQoYnVmZmVycy5hY3RpbikpO1xuICBhc3NlcnQoXCJ5b3VuZyByZWFyIG5ldHdvcmsgaXMgbm90IHByZW1hdHVyZWx5IGNsZWFyZWRcIiwgdVs3XSA9PT0gMSAmJiB1WzE2XSA9PT0gMCk7XG4gIGNvbnN0IGJlZm9yZSA9IG5ldyBGbG9hdDMyQXJyYXkoYXdhaXQgcmVhZChidWZmZXJzLnNuYXBzaG90LCAzMiAqIChjb3VudHMuYWN0aW4gKyBjb3VudHMubWVtYnJhbmUgKyAxKSwgMzIpKTtcbiAgbWVtYnJhbmUoMTAwKTtcbiAgZGlzcGF0Y2goXCJwb2xhcml0eVwiKTtcbiAgY29uc3QgYWZ0ZXIgPSBuZXcgRmxvYXQzMkFycmF5KGF3YWl0IHJlYWQoYnVmZmVycy5zbmFwc2hvdCwgMzIgKiAoY291bnRzLmFjdGluICsgY291bnRzLm1lbWJyYW5lICsgMSksIDMyKSk7XG4gIGFzc2VydChcInBvbGFyaXR5IHZlY3RvciBwZXJzaXN0cyB1bmRlciBjZWxsIHRyYW5zbGF0aW9uXCIsIE1hdGguYWJzKGJlZm9yZVsyXSAtIGFmdGVyWzJdKSA8IDFlLTYgJiYgTWF0aC5hYnMoYmVmb3JlWzNdIC0gYWZ0ZXJbM10pIDwgMWUtNiAmJiBhZnRlclsyXSA+IDAuOTkpO1xuICBtZW1icmFuZSgpO1xuICBkaXNwYXRjaChcInBvbGFyaXR5XCIpO1xuICBjb25maWd1cmUoeyBtb3RvclJlYXJCaWFzOiAxLCBteW9zaW5TdHJlbmd0aDogMC4wNSwgbXlvc2luU3BlZWQ6IDAuMDIgfSk7XG4gIGZvciAoY29uc3QgW3Bvc2l0aW9ucywgbmFtZSwgYWN0aXZlXSBvZiBbXG4gICAgW1sxMCwgMTQsIDIwLCAxNl0sIFwibWF0dXJlIHJlYXIgbW90b3IgcHJvZHVjZXMgY29udHJhY3Rpb25cIiwgdHJ1ZV0sXG4gICAgW1s4MCwgODQsIDkwLCA4Nl0sIFwibWF0dXJlIGZyb250IG1vdG9yIHN0YXlzIGluYWN0aXZlXCIsIGZhbHNlXSxcbiAgXSBhcyBjb25zdCkge1xuICAgIGZpbGFtZW50cygxMDAwLCBbLi4ucG9zaXRpb25zXSk7XG4gICAgY29uc3QgbGluayA9IG5ldyBVaW50MzJBcnJheSg4ICogKDI1NiArIGNvdW50cy5tZW1icmFuZSkpO1xuICAgIGxpbmsuc2V0KFsxLCAzLCAwLCAxLCAxLCAwLCAzLCAyXSk7XG4gICAgbmV3IEZsb2F0MzJBcnJheShsaW5rLmJ1ZmZlcilbMl0gPSA1O1xuICAgIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihidWZmZXJzLmxpbmtzLCAwLCBsaW5rKTtcbiAgICBkaXNwYXRjaChcIm1vdG9yXCIpO1xuICAgIGNvbnN0IG1vdmVkID0gbmV3IEZsb2F0MzJBcnJheShhd2FpdCByZWFkKGJ1ZmZlcnMuYWN0aW4pKTtcbiAgICBhc3NlcnQobmFtZSwgYWN0aXZlID8gbW92ZWRbMl0gPiBwb3NpdGlvbnNbMF0gJiYgbW92ZWRbMjJdIDwgcG9zaXRpb25zWzJdIDogbW92ZWRbMl0gPT09IHBvc2l0aW9uc1swXSAmJiBtb3ZlZFsyMl0gPT09IHBvc2l0aW9uc1syXSk7XG4gIH1cbiAgbWVtYnJhbmUoMCwgdHJ1ZSk7XG4gIGZpbGFtZW50cygxMDAwKTtcbiAgY29uc3QgbGluayA9IG5ldyBVaW50MzJBcnJheSg4ICogKDI1NiArIGNvdW50cy5tZW1icmFuZSkpO1xuICBsaW5rLnNldChbMSwgMCwgMCwgNjAwLCAxLCAwLCAwLCAwXSwgMjU2ICogOCk7XG4gIG5ldyBGbG9hdDMyQXJyYXkobGluay5idWZmZXIpWzI1NiAqIDggKyAyXSA9IDI7XG4gIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihidWZmZXJzLmxpbmtzLCAwLCBsaW5rKTtcbiAgY29uZmlndXJlKHsgbWVtYnJhbmVDb3VwbGluZzogMC4wNSwgdGV0aGVyVHVybm92ZXI6IDEsIHRldGhlck9uUmF0ZTogMSwgdGV0aGVyT2ZmUmF0ZTogMCwgdGV0aGVyTG9hZE9mZjogMCwgdGV0aGVyUmVjb3ZlcnlTdGVwczogNDAgfSk7XG4gIGRpc3BhdGNoKFwidGV0aGVyXCIpO1xuICBsZXQgbGlua3MgPSBuZXcgVWludDMyQXJyYXkoYXdhaXQgcmVhZChidWZmZXJzLmxpbmtzKSk7XG4gIGFzc2VydChcImV4cGlyZWQgdGV0aGVyIGVudGVycyBhbiB1bmJvdW5kIGR3ZWxsXCIsIGxpbmtzWzI1NiAqIDhdID09PSAwICYmIGxpbmtzWzI1NiAqIDggKyAzXSA9PT0gNDApO1xuICBkaXNwYXRjaChcInRldGhlclwiKTtcbiAgbGlua3MgPSBuZXcgVWludDMyQXJyYXkoYXdhaXQgcmVhZChidWZmZXJzLmxpbmtzKSk7XG4gIGFzc2VydChcInRldGhlciBkb2VzIG5vdCByZWJpbmQgb24gdGhlIG5leHQgc3RlcFwiLCBsaW5rc1syNTYgKiA4XSA9PT0gMCAmJiBsaW5rc1syNTYgKiA4ICsgM10gPT09IDM5KTtcbiAgZGlzcGF0Y2goXCJ0ZXRoZXJcIiwgNDApO1xuICBsaW5rcyA9IG5ldyBVaW50MzJBcnJheShhd2FpdCByZWFkKGJ1ZmZlcnMubGlua3MpKTtcbiAgYXNzZXJ0KFwidGV0aGVyIGNhbiByZWJpbmQgYWZ0ZXIgaXRzIGR3ZWxsXCIsIGxpbmtzWzI1NiAqIDhdID4gMCk7XG4gIHJldHVybiBjaGVja3M7XG59XG4iLCJleHBvcnQgZnVuY3Rpb24gY3JlYXRlU2ltdWxhdGlvblBpcGVsaW5lcyhkZXZpY2U6IEdQVURldmljZSwgbW9kdWxlOiBHUFVTaGFkZXJNb2R1bGUsIGxheW91dDogR1BVUGlwZWxpbmVMYXlvdXQpIHtcbiAgcmV0dXJuIHtcbiAgICByZXNvbHZlQ3VlOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJyZXNvbHZlX2Zyb250X2N1ZVwiIH0gfSksXG4gICAgZHJhd0N1ZTogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwiZHJhd19yZXNvbHZlZF9jdWVcIiB9IH0pLFxuICAgIG1lYXN1cmVFbmNsb3N1cmU6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcIm1lYXN1cmVfZW5jbG9zdXJlXCIgfSB9KSxcbiAgICB2b2x1bWVNb2JpbGl0eTpkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHtsYXlvdXQsY29tcHV0ZTp7bW9kdWxlLGVudHJ5UG9pbnQ6XCJtZWFzdXJlX3ZvbHVtZV9tb2JpbGl0eVwifX0pLFxuICAgIGJ1aWxkRW5jbG9zdXJlUm93czogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwiYnVpbGRfZW5jbG9zdXJlX3Jvd3NcIiB9IH0pLFxuICAgIGRyYXdSZXNlcnZvaXI6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcImRyYXdfcmVzZXJ2b2lyX2NvbXBhcnRtZW50XCIgfSB9KSxcbiAgICBwcm9qZWN0RW5jbG9zdXJlQXJlYTogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwicHJvamVjdF9lbmNsb3N1cmVfYXJlYVwiIH0gfSksXG4gICAgcHJvamVjdEVuY2xvc3VyZVByZXNzdXJlOmRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoe2xheW91dCxjb21wdXRlOnttb2R1bGUsZW50cnlQb2ludDpcInByb2plY3RfZW5jbG9zdXJlX3ByZXNzdXJlXCJ9fSksXG4gICAgcHJvamVjdFJvdW5kZWRWb2x1bWU6ZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7bGF5b3V0LGNvbXB1dGU6e21vZHVsZSxlbnRyeVBvaW50OlwicHJvamVjdF9yb3VuZGVkX3ZvbHVtZVwifX0pLFxuICAgIGNvbnRhaW5GaWxhbWVudFBvaW50czogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwiY29udGFpbl9maWxhbWVudF9wb2ludHNcIiB9IH0pLFxuICAgIGNvbnRhaW5GaWxhbWVudEJvbmRzOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJjb250YWluX2ZpbGFtZW50X2JvbmRzXCIgfSB9KSxcbiAgICBzbmFwc2hvdE1lY2hhbmljczogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwic25hcHNob3RfbWVjaGFuaWNzXCIgfSB9KSxcbiAgICBmcmVlemVNZW1icmFuZTpkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHtsYXlvdXQsY29tcHV0ZTp7bW9kdWxlLGVudHJ5UG9pbnQ6XCJmcmVlemVfbWVtYnJhbmVfZ2VvbWV0cnlcIn19KSxcbiAgICBmcmVlemVBY3RpbjpkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHtsYXlvdXQsY29tcHV0ZTp7bW9kdWxlLGVudHJ5UG9pbnQ6XCJmcmVlemVfYWN0aW5fZ2VvbWV0cnlcIn19KSxcbiAgICBhY3Rpbkxlbmd0aHM6ZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7bGF5b3V0LGNvbXB1dGU6e21vZHVsZSxlbnRyeVBvaW50OlwiYWN0aW5fbGVuZ3RoX3VwZGF0ZXNcIn19KSxcbiAgICBjbGVhckFzc2VtYmx5OmRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoe2xheW91dCxjb21wdXRlOnttb2R1bGUsZW50cnlQb2ludDpcImNsZWFyX2Fzc2VtYmx5X3NvdXJjZXNcIn19KSxcbiAgICByZXNvbHZlQXNzZW1ibHk6ZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7bGF5b3V0LGNvbXB1dGU6e21vZHVsZSxlbnRyeVBvaW50OlwicmVzb2x2ZV9hc3NlbWJseV9zb3VyY2VzXCJ9fSksXG4gICAgZnJlZXplRmllbGRzOmRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoe2xheW91dCxjb21wdXRlOnttb2R1bGUsZW50cnlQb2ludDpcImZyZWV6ZV9yZWFjdGlvbl9maWVsZHNcIn19KSxcbiAgICBtb3RvckxpbmtzOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJtb3Rvcl9saW5rc1wiIH0gfSksXG4gICAgbWVtYnJhbmVUZXRoZXJzOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJtZW1icmFuZV90ZXRoZXJzXCIgfSB9KSxcbiAgICBhcHBseU1lY2hhbmljYWxGb3JjZXM6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcImFwcGx5X21lY2hhbmljYWxfZm9yY2VzXCIgfSB9KSxcbiAgICBkcmF3TWVjaGFuaWNhbExpbmtzOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJkcmF3X21lY2hhbmljYWxfbGlua3NcIiB9IH0pLFxuICAgIGxpbmVDb25zdHJhaW50OiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJsaW5lX2NvbnN0cmFpbnRfdXBkYXRlc1wiIH0gfSksXG4gICAgbWVtYnJhbmVUYW5nZW50aWFsRmxvdzogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwibWVtYnJhbmVfdGFuZ2VudGlhbF9mbG93XCIgfSB9KSxcbiAgICBvcmllbnRhdGlvblVwZGF0ZTogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwib3JpZW50YXRpb25fdXBkYXRlc1wiIH0gfSksXG4gICAgY29zc2VyYXRVcGRhdGU6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcImNvc3NlcmF0X3VwZGF0ZXNcIiB9IH0pLFxuICAgIHJlc2V0QWN0aW46IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcInJlc2V0X2FjdGluXCIgfSB9KSxcbiAgICByZXNldE1lbWJyYW5lOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJyZXNldF9tZW1icmFuZVwiIH0gfSksXG4gICAgc3RlcmljRm9yY2VVcGRhdGU6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcInN0ZXJpY19mb3JjZV91cGRhdGVzXCIgfSB9KSxcbiAgICBhY3RpbkJpbmQ6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcImJpbmRfYWN0aW5fbW9ub21lclwiIH0gfSksXG4gICAgYWN0aW5Qb2x5bWVyUG9zaXRpb246IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcInVwZGF0ZV9hY3Rpbl9wb2x5bWVyX3Bvc2l0aW9uXCIgfSB9KSxcbiAgICBhY3Rpbk1vbm9tZXJQb3NpdGlvbjogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwidXBkYXRlX2FjdGluX21vbm9tZXJfcG9zaXRpb25cIiB9IH0pLFxuICAgIHVuYmluZE1pblBvbGU6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcInVuYmluZF9taW5fcG9sZVwiIH0gfSksXG4gICAgbWVtYnJhbmVUb1RleHR1cmVzOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJtZW1icmFuZV90b190ZXh0dXJlc1wiIH0gfSksXG4gICAgYWN0aW5lc1RvVGV4dHVyZXM6IGRldmljZS5jcmVhdGVDb21wdXRlUGlwZWxpbmUoeyBsYXlvdXQsIGNvbXB1dGU6IHsgbW9kdWxlLCBlbnRyeVBvaW50OiBcImFjdGluZXNfdG9fdGV4dHVyZXNcIiB9IH0pLFxuICAgIGNsZWFyUmVuZGVyTGF5ZXJzOiBkZXZpY2UuY3JlYXRlQ29tcHV0ZVBpcGVsaW5lKHsgbGF5b3V0LCBjb21wdXRlOiB7IG1vZHVsZSwgZW50cnlQb2ludDogXCJjbGVhcl9yZW5kZXJfbGF5ZXJzXCIgfSB9KSxcbiAgICB1cGRhdGVUZXh0dXJlczogZGV2aWNlLmNyZWF0ZUNvbXB1dGVQaXBlbGluZSh7IGxheW91dCwgY29tcHV0ZTogeyBtb2R1bGUsIGVudHJ5UG9pbnQ6IFwidXBkYXRlX3RleHR1cmVzXCIgfSB9KSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gZGlzcGF0Y2gocGFzczogR1BVQ29tcHV0ZVBhc3NFbmNvZGVyLCBwaXBlbGluZTogR1BVQ29tcHV0ZVBpcGVsaW5lLCB4OiBudW1iZXIsIHkgPSAxKSB7XG4gIHBhc3Muc2V0UGlwZWxpbmUocGlwZWxpbmUpO1xuICBwYXNzLmRpc3BhdGNoV29ya2dyb3Vwcyh4LCB5KTtcbn1cbnR5cGUgQm91bmRhcnlHdWFyZD17c2F2ZTpHUFVDb21wdXRlUGlwZWxpbmU7c25hcHNob3Q6R1BVQ29tcHV0ZVBpcGVsaW5lO2RldGVjdDpHUFVDb21wdXRlUGlwZWxpbmU7YmFja3RyYWNrOkdQVUNvbXB1dGVQaXBlbGluZTtzaHJpbms6R1BVQ29tcHV0ZVBpcGVsaW5lO3JlamVjdDpHUFVDb21wdXRlUGlwZWxpbmU7dm9sdW1lUmVqZWN0aW9uOkdQVUNvbXB1dGVQaXBlbGluZTtwcmVSZWplY3Rpb246R1BVQ29tcHV0ZVBpcGVsaW5lO2ZvcmNlUmVqZWN0aW9uOkdQVUNvbXB1dGVQaXBlbGluZTtwcmVwYXJlOkdQVUNvbXB1dGVQaXBlbGluZTtzbmFwc2hvdEFnYWluOkdQVUNvbXB1dGVQaXBlbGluZTtkZXRlY3RBZ2FpbjpHUFVDb21wdXRlUGlwZWxpbmV9O1xuZXhwb3J0IHR5cGUgTWVjaGFuaWNhbFRyYW5zYWN0aW9uPVJlY29yZDxcInNhdmVcInxcImZyZWV6ZVwifFwiY2xlYXJcInxcImNvbnRhY3RzXCJ8XCJhcHBseVwifFwiYXJlYXNcInxcInByZXBhcmVcInxcInN3ZWVwc1wifFwidmFsaWRhdGVBcmVhc1wifFwiZGVjaWRlXCJ8XCJiYWNrdHJhY2tcInxcImZpbmlzaFwiLEdQVUNvbXB1dGVQaXBlbGluZT47XG5leHBvcnQgZnVuY3Rpb24gZmluaXNoTWVjaGFuaWNhbFRyYW5zYWN0aW9uKHBhc3M6R1BVQ29tcHV0ZVBhc3NFbmNvZGVyLHR4Ok1lY2hhbmljYWxUcmFuc2FjdGlvbixjb3VudHM6e0FDVElOOm51bWJlcjtNRU1CUkFORTpudW1iZXJ9KXtcbiAgY29uc3Qgbj1jb3VudHMuQUNUSU4rY291bnRzLk1FTUJSQU5FO1xuICBjb25zdCBhcmVhPSgpPT57ZGlzcGF0Y2gocGFzcyx0eC5mcmVlemUsbik7ZGlzcGF0Y2gocGFzcyx0eC5hcmVhcyxjb3VudHMuTUVNQlJBTkUpO307XG4gIGNvbnN0IGNoZWNrPSgpPT57ZGlzcGF0Y2gocGFzcyx0eC5wcmVwYXJlLDEpO2Rpc3BhdGNoKHBhc3MsdHguc3dlZXBzLG4pO2Rpc3BhdGNoKHBhc3MsdHgudmFsaWRhdGVBcmVhcyxjb3VudHMuTUVNQlJBTkUpO2Rpc3BhdGNoKHBhc3MsdHguZGVjaWRlLDEpO307XG4gIGFyZWEoKTtjaGVjaygpO1xuICAvLyBDbGVhbiBjYW5kaWRhdGVzIHNraXAgYWxsIGZ1cnRoZXIgcGFpciBzY2FucyBvbiBHUFUuIENvbmZsaWN0ZWQgcHJvcG9zYWxzXG4gIC8vIGFsdGVybmF0ZSBjb3VwbGVkIGNvbnRhY3QgdXBkYXRlcyBhbmQgZXhhY3QgY29tcGFydG1lbnQtYXJlYSByZXRyYWN0aW9uLlxuICBmb3IobGV0IGl0ZXJhdGlvbj0wO2l0ZXJhdGlvbjw2O2l0ZXJhdGlvbisrKXtcbiAgICBkaXNwYXRjaChwYXNzLHR4LmZyZWV6ZSxuKTtkaXNwYXRjaChwYXNzLHR4LmNsZWFyLG4pO2Rpc3BhdGNoKHBhc3MsdHguY29udGFjdHMsbik7ZGlzcGF0Y2gocGFzcyx0eC5hcHBseSxuKTtcbiAgICBhcmVhKCk7Y2hlY2soKTtcbiAgfVxuICBmb3IobGV0IGF0dGVtcHQ9MDthdHRlbXB0PDY7YXR0ZW1wdCsrKXtcbiAgICBkaXNwYXRjaChwYXNzLHR4LmJhY2t0cmFjayxuKTthcmVhKCk7Y2hlY2soKTtcbiAgfVxuICBkaXNwYXRjaChwYXNzLHR4LmZpbmlzaCxuKTtcbn1cbmZ1bmN0aW9uIGd1YXJkQm91bmRhcnkocGFzczpHUFVDb21wdXRlUGFzc0VuY29kZXIsZ3VhcmQ6Qm91bmRhcnlHdWFyZCxuOm51bWJlcixzdGFnZTpHUFVDb21wdXRlUGlwZWxpbmUpe1xuICBkaXNwYXRjaChwYXNzLGd1YXJkLnNuYXBzaG90LG4pO2Rpc3BhdGNoKHBhc3MsZ3VhcmQuZGV0ZWN0LG4pO2Rpc3BhdGNoKHBhc3MsZ3VhcmQuYmFja3RyYWNrLG4pO1xuICAvLyBObyByZWFkYmFjazogYSBjbGVhbiBmaXJzdCBjaGVjayBza2lwcyBhbGwgc3Vic2VxdWVudCBwYWlyIHNjYW5zIG9uIEdQVS5cbiAgLy8gQSBsb2NhbCByb2xsYmFjayBjYW4gZXhwb3NlIGEgbmV3IG5laWdoYm91cmluZyBjb25mbGljdC4gUHJvcGFnYXRlIHRoYXRcbiAgLy8gY29uc2VydmF0aXZlIGNvcnJlY3Rpb24gbG9jYWxseSBiZWZvcmUgc2hyaW5raW5nL3JlamVjdGluZyB0aGUgd2hvbGUgY2VsbC5cbiAgZm9yKGxldCBhdHRlbXB0PTA7YXR0ZW1wdDw3O2F0dGVtcHQrKyl7XG4gICAgZGlzcGF0Y2gocGFzcyxndWFyZC5wcmVwYXJlLDEpO2Rpc3BhdGNoKHBhc3MsZ3VhcmQuc25hcHNob3RBZ2FpbixuKTtkaXNwYXRjaChwYXNzLGd1YXJkLmRldGVjdEFnYWluLG4pO2Rpc3BhdGNoKHBhc3MsZ3VhcmQuYmFja3RyYWNrLG4pO1xuICB9XG4gIGZvcihsZXQgYXR0ZW1wdD0wO2F0dGVtcHQ8NDthdHRlbXB0Kyspe1xuICAgIGRpc3BhdGNoKHBhc3MsZ3VhcmQucHJlcGFyZSwxKTtkaXNwYXRjaChwYXNzLGd1YXJkLnNuYXBzaG90QWdhaW4sbik7ZGlzcGF0Y2gocGFzcyxndWFyZC5kZXRlY3RBZ2FpbixuKTtkaXNwYXRjaChwYXNzLGd1YXJkLnNocmluayxuKTtcbiAgfVxuICBkaXNwYXRjaChwYXNzLGd1YXJkLnByZXBhcmUsMSk7ZGlzcGF0Y2gocGFzcyxndWFyZC5zbmFwc2hvdEFnYWluLG4pO2Rpc3BhdGNoKHBhc3MsZ3VhcmQuZGV0ZWN0QWdhaW4sbik7ZGlzcGF0Y2gocGFzcyxzdGFnZSwxKTtkaXNwYXRjaChwYXNzLGd1YXJkLnJlamVjdCxuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJ1blNpbXVsYXRpb25TdGVwKFxuICBkZXZpY2U6IEdQVURldmljZSxcbiAgcGlwZWxpbmVzOiBSZXR1cm5UeXBlPHR5cGVvZiBjcmVhdGVTaW11bGF0aW9uUGlwZWxpbmVzPixcbiAgYmluZEdyb3VwOiBHUFVCaW5kR3JvdXAsXG4gIHdvcmtncm91cENvdW50czogeyBBQ1RJTjogbnVtYmVyOyBNRU1CUkFORTogbnVtYmVyIH0sXG4gIHRleHR1cmVXb3JrZ3JvdXBDb3VudDogW251bWJlciwgbnVtYmVyXSxcbiAgbGluZUNvbnN0cmFpbnRGdW5jdGlvbjogKHBhc3M6IEdQVUNvbXB1dGVQYXNzRW5jb2RlcikgPT4gdm9pZCxcbiAgZnJhbWVOcjogbnVtYmVyLFxuICBpc0xhc3RTdGVwT2ZGcmFtZTogYm9vbGVhbixcbiAgZW5jbG9zdXJlID0gZmFsc2UsXG4gIHBlcnNpc3RlbnRQb2xhcml0eSA9IGZhbHNlLFxuICBxdWVyeUluZm8/OiB7IHF1ZXJ5U2V0OiBHUFVRdWVyeVNldDsgaXNGaXJzdFN0ZXA6IGJvb2xlYW4gfSxcbiAgZXh0ZW5zaW9ucz86IHtcbiAgICB0cmFuc2FjdGlvbj86TWVjaGFuaWNhbFRyYW5zYWN0aW9uO1xuICAgIGdyb3d0aDogR1BVQ29tcHV0ZVBpcGVsaW5lO1xuICAgIHJlbGF4PzpHUFVDb21wdXRlUGlwZWxpbmU7XG4gICAgc2xlZXZlcz86R1BVQ29tcHV0ZVBpcGVsaW5lO1xuICAgIGZvcmNlczogR1BVQ29tcHV0ZVBpcGVsaW5lO1xuICAgIHNlbnNlPzogR1BVQ29tcHV0ZVBpcGVsaW5lO1xuICAgIGV4cGxvcmU/OiBHUFVDb21wdXRlUGlwZWxpbmU7XG4gICAgZnJvbnRMb2FkPzogR1BVQ29tcHV0ZVBpcGVsaW5lO1xuICAgIHBvbHltZXJpemF0aW9uPzpHUFVDb21wdXRlUGlwZWxpbmU7XG4gICAgYm91bmRhcnk/OiBCb3VuZGFyeUd1YXJkO1xuICAgIGNvcnRleD86IEdQVUNvbXB1dGVQaXBlbGluZTtcbiAgICBkcmF3Q29ydGV4PzogR1BVQ29tcHV0ZVBpcGVsaW5lO1xuICAgIGRyYXdUaXBzPzogR1BVQ29tcHV0ZVBpcGVsaW5lO1xuICAgIG51Y2xldXM6IHsgbWVhc3VyZTogR1BVQ29tcHV0ZVBpcGVsaW5lOyBtb3ZlPzpHUFVDb21wdXRlUGlwZWxpbmU7IGV4Y2x1ZGU6IEdQVUNvbXB1dGVQaXBlbGluZTsgcmVzdG9yZTogR1BVQ29tcHV0ZVBpcGVsaW5lOyBjbGVhcjogR1BVQ29tcHV0ZVBpcGVsaW5lOyBjb25maW5lOiBHUFVDb21wdXRlUGlwZWxpbmUgfTtcbiAgfSxcbiAgc2Vuc29yeUdyb3VwPzogR1BVQmluZEdyb3VwXG4pIHtcbiAgLy8gT25lIHN1Ym1pc3Npb24gcGVyIGZpeGVkIHN0ZXAuIERpc3BhdGNoIG9yZGVyIGFuZCBpdGVyYXRpb24gY291bnRzIGFyZVxuICAvLyB1bmNoYW5nZWQ7IGRpc3BhdGNoIGJvdW5kYXJpZXMgcmV0YWluIHN0b3JhZ2UgZGVwZW5kZW5jaWVzLiBVbmlmb3JtIHdyaXRlc1xuICAvLyByZW1haW4gQkVGT1JFIGVhY2ggc3RlcCBzdWJtaXNzaW9uLCBzbyBzcHJvdXRzIGFyZSBub3Qgb3ZlcndyaXR0ZW4gYnkgdGhlXG4gIC8vIGxhc3Qgc3RlcCdzIHZhbHVlcyB3aGVuIHNldmVyYWwgZml4ZWQgc3RlcHMgc2hhcmUgYW4gYW5pbWF0aW9uIGZyYW1lLlxuICBjb25zdCBlbmNvZGVyID0gZGV2aWNlLmNyZWF0ZUNvbW1hbmRFbmNvZGVyKCk7XG4gIGNvbnN0IHBhc3MgPSBlbmNvZGVyLmJlZ2luQ29tcHV0ZVBhc3Moe1xuICAgIC4uLihxdWVyeUluZm8/LmlzRmlyc3RTdGVwICYmIHtcbiAgICAgIHRpbWVzdGFtcFdyaXRlczoge1xuICAgICAgICBxdWVyeVNldDogcXVlcnlJbmZvLnF1ZXJ5U2V0LFxuICAgICAgICBiZWdpbm5pbmdPZlBhc3NXcml0ZUluZGV4OiAwLFxuICAgICAgICBlbmRPZlBhc3NXcml0ZUluZGV4OiAxLFxuICAgICAgfSxcbiAgICB9KSxcbiAgfSk7XG4gIHBhc3Muc2V0QmluZEdyb3VwKDAsIGJpbmRHcm91cCk7XG4gIGlmKHNlbnNvcnlHcm91cCkgcGFzcy5zZXRCaW5kR3JvdXAoMSxzZW5zb3J5R3JvdXApO1xuICBpZihleHRlbnNpb25zPy5ib3VuZGFyeSkgZGlzcGF0Y2gocGFzcyxleHRlbnNpb25zLmJvdW5kYXJ5LnNhdmUsd29ya2dyb3VwQ291bnRzLk1FTUJSQU5FKTtcblxuICBpZiAocGVyc2lzdGVudFBvbGFyaXR5KSBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMubWVhc3VyZUVuY2xvc3VyZSwgMSk7XG4gIGlmKGV4dGVuc2lvbnM/LnNlbnNlKSBkaXNwYXRjaChwYXNzLGV4dGVuc2lvbnMuc2Vuc2UsMSk7XG4gIGlmKGV4dGVuc2lvbnM/LmV4cGxvcmUpIGRpc3BhdGNoKHBhc3MsZXh0ZW5zaW9ucy5leHBsb3JlLDEpO1xuICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMucmVzb2x2ZUN1ZSwgMSk7XG5cbiAgaWYgKGlzTGFzdFN0ZXBPZkZyYW1lKSB7XG4gICAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmNsZWFyUmVuZGVyTGF5ZXJzLCAuLi50ZXh0dXJlV29ya2dyb3VwQ291bnQpO1xuICB9XG4gIGlmKGV4dGVuc2lvbnM/LnRyYW5zYWN0aW9uKWRpc3BhdGNoKHBhc3MsZXh0ZW5zaW9ucy50cmFuc2FjdGlvbi5zYXZlLHdvcmtncm91cENvdW50cy5BQ1RJTit3b3JrZ3JvdXBDb3VudHMuTUVNQlJBTkUpO1xuICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMuc3RlcmljRm9yY2VVcGRhdGUsIHdvcmtncm91cENvdW50cy5NRU1CUkFORSk7XG4gIGxpbmVDb25zdHJhaW50RnVuY3Rpb24ocGFzcyk7XG4gIC8vIFRoZSBudWNsZXVzIGRpc2MgaXMgYWxzbyByZXN0b3JlZCBiZWZvcmUgdGhlIGZpcnN0IGNvbnRhaW5tZW50IG9mIHRoZSBzdGVwLFxuICAvLyBzbyB0aGF0IHRoZSBhY3RpbiBpcyBoZWxkIGFnYWluc3QgYSBkaXNjIGFuZCBub3QgYWdhaW5zdCBzdGVyaWMgZGVudHMuXG4gIGlmIChleHRlbnNpb25zKSB7XG4gICAgZGlzcGF0Y2gocGFzcywgZXh0ZW5zaW9ucy5udWNsZXVzLm1lYXN1cmUsIDEpO1xuICAgIGRpc3BhdGNoKHBhc3MsIGV4dGVuc2lvbnMubnVjbGV1cy5yZXN0b3JlLCAxKTtcbiAgfVxuICBpZihleHRlbnNpb25zPy5ib3VuZGFyeSkgZ3VhcmRCb3VuZGFyeShwYXNzLGV4dGVuc2lvbnMuYm91bmRhcnksd29ya2dyb3VwQ291bnRzLk1FTUJSQU5FLGV4dGVuc2lvbnMuYm91bmRhcnkucHJlUmVqZWN0aW9uKTtcbiAgaWYoZXh0ZW5zaW9ucz8udHJhbnNhY3Rpb24pZmluaXNoTWVjaGFuaWNhbFRyYW5zYWN0aW9uKHBhc3MsZXh0ZW5zaW9ucy50cmFuc2FjdGlvbix3b3JrZ3JvdXBDb3VudHMpO1xuICBpZiAoZW5jbG9zdXJlKSBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMuYnVpbGRFbmNsb3N1cmVSb3dzLCBNYXRoLmNlaWwoKHRleHR1cmVXb3JrZ3JvdXBDb3VudFsxXSAqIDE2KSAvIDQpKTtcbiAgaWYgKGV4dGVuc2lvbnMpIGRpc3BhdGNoKHBhc3MsIGV4dGVuc2lvbnMuZ3Jvd3RoLCAxKTtcbiAgaWYoZXh0ZW5zaW9ucz8udHJhbnNhY3Rpb24pZGlzcGF0Y2gocGFzcyxleHRlbnNpb25zLnRyYW5zYWN0aW9uLnNhdmUsd29ya2dyb3VwQ291bnRzLkFDVElOK3dvcmtncm91cENvdW50cy5NRU1CUkFORSk7XG4gIGlmKGV4dGVuc2lvbnM/LnJlbGF4KSBkaXNwYXRjaChwYXNzLGV4dGVuc2lvbnMucmVsYXgsMSk7XG4gIGlmKGV4dGVuc2lvbnM/LnNsZWV2ZXMpIGRpc3BhdGNoKHBhc3MsZXh0ZW5zaW9ucy5zbGVldmVzLHdvcmtncm91cENvdW50cy5NRU1CUkFORSk7XG4gIGlmKGV4dGVuc2lvbnM/LnRyYW5zYWN0aW9uKWZpbmlzaE1lY2hhbmljYWxUcmFuc2FjdGlvbihwYXNzLGV4dGVuc2lvbnMudHJhbnNhY3Rpb24sd29ya2dyb3VwQ291bnRzKTtcbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmFjdGluQmluZCwgd29ya2dyb3VwQ291bnRzLkFDVElOKTtcbiAgLy8gS2VlcCBncmFwaCByZW1vdmFsL2FnZSByZWFjdGlvbnMgb3V0c2lkZSBhIHRyYW5zYWN0aW9uIHRvby4gRWFjaCByZWFjdGlvblxuICAvLyBzdGlsbCBydW5zIG9uY2UgcGVyIHVuY2hhbmdlZCBtb2RlbCBzdGVwOyB0aGUgbWVjaGFuaWNhbCBzb2x2ZSBzZWVzIGEgZml4ZWQgZ3JhcGguXG4gIGlmKGV4dGVuc2lvbnM/LnRyYW5zYWN0aW9uKWRpc3BhdGNoKHBhc3MscGlwZWxpbmVzLnVuYmluZE1pblBvbGUsd29ya2dyb3VwQ291bnRzLkFDVElOKTtcbiAgaWYoZXh0ZW5zaW9ucz8udHJhbnNhY3Rpb24pZGlzcGF0Y2gocGFzcyxleHRlbnNpb25zLnRyYW5zYWN0aW9uLnNhdmUsd29ya2dyb3VwQ291bnRzLkFDVElOK3dvcmtncm91cENvdW50cy5NRU1CUkFORSk7XG4gIGlmKGV4dGVuc2lvbnM/LmV4cGxvcmUpZGlzcGF0Y2gocGFzcyxwaXBlbGluZXMuZnJlZXplQWN0aW4sd29ya2dyb3VwQ291bnRzLkFDVElOKTtcbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmFjdGluUG9seW1lclBvc2l0aW9uLCB3b3JrZ3JvdXBDb3VudHMuQUNUSU4pO1xuICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMuYWN0aW5Nb25vbWVyUG9zaXRpb24sIHdvcmtncm91cENvdW50cy5BQ1RJTik7XG4gIGlmKCFleHRlbnNpb25zPy50cmFuc2FjdGlvbilkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMudW5iaW5kTWluUG9sZSwgd29ya2dyb3VwQ291bnRzLkFDVElOKTtcbiAgaWYgKGVuY2xvc3VyZSkgZW5jb2RlRW5jbG9zdXJlKHBhc3MsIHBpcGVsaW5lcywgd29ya2dyb3VwQ291bnRzLCB0ZXh0dXJlV29ya2dyb3VwQ291bnRbMV0gKiAxNixleHRlbnNpb25zPy5leHBsb3JlPzQ6MSk7XG4gIGlmKGV4dGVuc2lvbnM/LnRyYW5zYWN0aW9uKXtcbiAgICBmaW5pc2hNZWNoYW5pY2FsVHJhbnNhY3Rpb24ocGFzcyxleHRlbnNpb25zLnRyYW5zYWN0aW9uLHdvcmtncm91cENvdW50cyk7XG4gICAgZGlzcGF0Y2gocGFzcyxwaXBlbGluZXMubWVhc3VyZUVuY2xvc3VyZSwxKTtcbiAgICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5idWlsZEVuY2xvc3VyZVJvd3MsTWF0aC5jZWlsKCh0ZXh0dXJlV29ya2dyb3VwQ291bnRbMV0qMTYpLzQpKTtcbiAgfVxuICBpZihleHRlbnNpb25zPy5leHBsb3JlKWRpc3BhdGNoKHBhc3MscGlwZWxpbmVzLmNsZWFyQXNzZW1ibHksLi4udGV4dHVyZVdvcmtncm91cENvdW50KTtcbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLm1lbWJyYW5lVG9UZXh0dXJlcywgd29ya2dyb3VwQ291bnRzLk1FTUJSQU5FKTtcbiAgaWYoZXh0ZW5zaW9ucz8uZXhwbG9yZSlkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5yZXNvbHZlQXNzZW1ibHksLi4udGV4dHVyZVdvcmtncm91cENvdW50KTtcbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmFjdGluZXNUb1RleHR1cmVzLCB3b3JrZ3JvdXBDb3VudHMuQUNUSU4pO1xuICBpZihleHRlbnNpb25zPy5leHBsb3JlKWRpc3BhdGNoKHBhc3MscGlwZWxpbmVzLmZyZWV6ZUZpZWxkcywuLi50ZXh0dXJlV29ya2dyb3VwQ291bnQpO1xuICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMudXBkYXRlVGV4dHVyZXMsIC4uLnRleHR1cmVXb3JrZ3JvdXBDb3VudCk7XG4gIGNvbnN0IG1lY2hhbmljYWxDb3VudCA9IHdvcmtncm91cENvdW50cy5BQ1RJTiArIHdvcmtncm91cENvdW50cy5NRU1CUkFORTtcbiAgaWYoZXh0ZW5zaW9ucz8udHJhbnNhY3Rpb24pZGlzcGF0Y2gocGFzcyxleHRlbnNpb25zLnRyYW5zYWN0aW9uLnNhdmUsbWVjaGFuaWNhbENvdW50KTtcbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLnNuYXBzaG90TWVjaGFuaWNzLCBtZWNoYW5pY2FsQ291bnQpO1xuICBpZihleHRlbnNpb25zPy5jb3J0ZXgpIGRpc3BhdGNoKHBhc3MsZXh0ZW5zaW9ucy5jb3J0ZXgsd29ya2dyb3VwQ291bnRzLk1FTUJSQU5FKTtcbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLm1vdG9yTGlua3MsIDEpO1xuICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMubWVtYnJhbmVUZXRoZXJzLCB3b3JrZ3JvdXBDb3VudHMuTUVNQlJBTkUpO1xuICBpZihleHRlbnNpb25zPy5wb2x5bWVyaXphdGlvbilkaXNwYXRjaChwYXNzLGV4dGVuc2lvbnMucG9seW1lcml6YXRpb24sd29ya2dyb3VwQ291bnRzLkFDVElOKTtcbiAgaWYgKGV4dGVuc2lvbnMpIHtcbiAgICBkaXNwYXRjaChwYXNzLCBleHRlbnNpb25zLmZvcmNlcywgMSk7XG4gICAgZGlzcGF0Y2gocGFzcywgZXh0ZW5zaW9ucy5udWNsZXVzLm1lYXN1cmUsIDEpO1xuICAgIGRpc3BhdGNoKHBhc3MsIGV4dGVuc2lvbnMubnVjbGV1cy5leGNsdWRlLCB3b3JrZ3JvdXBDb3VudHMuTUVNQlJBTkUpO1xuICB9XG4gIGlmKGV4dGVuc2lvbnM/LmZyb250TG9hZCkgZGlzcGF0Y2gocGFzcyxleHRlbnNpb25zLmZyb250TG9hZCwxKTtcbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmFwcGx5TWVjaGFuaWNhbEZvcmNlcywgbWVjaGFuaWNhbENvdW50KTtcbiAgaWYoZXh0ZW5zaW9ucz8ubnVjbGV1cy5tb3ZlKWRpc3BhdGNoKHBhc3MsZXh0ZW5zaW9ucy5udWNsZXVzLm1vdmUsMSk7XG4gIC8vIFRoZSBudWNsZXVzIGRpc2MgaXMgcmVzdG9yZWQgYWZ0ZXIgZXZlcnkgcGFzcyB0aGF0IG1vdmVzIG1lbWJyYW5lIGJ5IHZlcnRleC5cbiAgLy8gVGhlIGFyZWEgcHJvamVjdGlvbiB0aGF0IGZvbGxvd3Mgc2NhbGVzIGl0IGFzIGEgd2hvbGUsIHNvIGl0IHN0YXlzIGEgZGlzYyxcbiAgLy8gYW5kIHRoZSBhcmVhIGFuZCBhY3RpbiBjb250YWlubWVudCB0aGVuIHNlZSB0aGUgZmluYWwgbWVtYnJhbmUgb2YgdGhlIHN0ZXAuXG4gIGlmIChleHRlbnNpb25zKSB7XG4gICAgZGlzcGF0Y2gocGFzcywgZXh0ZW5zaW9ucy5udWNsZXVzLm1lYXN1cmUsIDEpO1xuICAgIGRpc3BhdGNoKHBhc3MsIGV4dGVuc2lvbnMubnVjbGV1cy5yZXN0b3JlLCAxKTtcbiAgICBkaXNwYXRjaChwYXNzLCBleHRlbnNpb25zLm51Y2xldXMuY2xlYXIsIHdvcmtncm91cENvdW50cy5NRU1CUkFORSk7XG4gICAgLy8gUGhhZ29zb21lcyBhcmUga2VwdCBpbnNpZGUgdGhlIG91dGxpbmUgYXMgaXQgbm93IGlzLlxuICAgIGRpc3BhdGNoKHBhc3MsIGV4dGVuc2lvbnMubnVjbGV1cy5jb25maW5lLCB3b3JrZ3JvdXBDb3VudHMuTUVNQlJBTkUpO1xuICB9XG4gIGlmKGV4dGVuc2lvbnM/LmJvdW5kYXJ5KSBndWFyZEJvdW5kYXJ5KHBhc3MsZXh0ZW5zaW9ucy5ib3VuZGFyeSx3b3JrZ3JvdXBDb3VudHMuTUVNQlJBTkUsZXh0ZW5zaW9ucy5ib3VuZGFyeS5mb3JjZVJlamVjdGlvbik7XG4gIGlmIChlbmNsb3N1cmUpIGVuY29kZUVuY2xvc3VyZShwYXNzLCBwaXBlbGluZXMsIHdvcmtncm91cENvdW50cywgdGV4dHVyZVdvcmtncm91cENvdW50WzFdICogMTYsZXh0ZW5zaW9ucz8uZXhwbG9yZT80OjEpO1xuICBpZihleHRlbnNpb25zPy5ib3VuZGFyeSl7XG4gICAgLy8gVGhlIGZpbmFsIGFyZWEgcHJvamVjdGlvbiBpcyBhZmZpbmUgaW4gZXhhY3QgYXJpdGhtZXRpYyBidXQgZmluaXRlIHByZWNpc2lvbiBjYW5cbiAgICAvLyBpbnZlcnQgbmVhcmx5IHRvdWNoaW5nIGVkZ2VzLiBDZXJ0aWZ5IGJvdGggbG9vcHMgQUZURVIgaXQ7IHJlamVjdCwgbmV2ZXIgYWNjZXB0LFxuICAgIC8vIGFuIGludGVyc2VjdGluZyBzaGFwZS4gUmVjb250YWluIG1hdGVyaWFsIHdpdGhvdXQgYW5vdGhlciBhcmVhIHJlc2NhbGluZy5cbiAgICBjb25zdCBndWFyZD1leHRlbnNpb25zLmJvdW5kYXJ5O1xuICAgIGRpc3BhdGNoKHBhc3MsZ3VhcmQuc25hcHNob3Qsd29ya2dyb3VwQ291bnRzLk1FTUJSQU5FKTtcbiAgICBkaXNwYXRjaChwYXNzLGd1YXJkLmRldGVjdCx3b3JrZ3JvdXBDb3VudHMuTUVNQlJBTkUpO1xuICAgIGRpc3BhdGNoKHBhc3MsZ3VhcmQudm9sdW1lUmVqZWN0aW9uLDEpO1xuICAgIGRpc3BhdGNoKHBhc3MsZ3VhcmQucmVqZWN0LHdvcmtncm91cENvdW50cy5NRU1CUkFORSk7XG4gICAgZGlzcGF0Y2gocGFzcyxwaXBlbGluZXMubWVhc3VyZUVuY2xvc3VyZSwxKTtcbiAgICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5idWlsZEVuY2xvc3VyZVJvd3MsTWF0aC5jZWlsKCh0ZXh0dXJlV29ya2dyb3VwQ291bnRbMV0qMTYpLzQpKTtcbiAgICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5jb250YWluRmlsYW1lbnRQb2ludHMsd29ya2dyb3VwQ291bnRzLkFDVElOKTtcbiAgICBmb3IobGV0IGk9MDtpPDI7aSsrKXtcbiAgICAgIGRpc3BhdGNoKHBhc3MscGlwZWxpbmVzLnNuYXBzaG90TWVjaGFuaWNzLG1lY2hhbmljYWxDb3VudCk7XG4gICAgICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5jb250YWluRmlsYW1lbnRCb25kcyx3b3JrZ3JvdXBDb3VudHMuQUNUSU4pO1xuICAgIH1cbiAgICBkaXNwYXRjaChwYXNzLGV4dGVuc2lvbnMubnVjbGV1cy5tZWFzdXJlLDEpO1xuICB9XG4gIGlmKGV4dGVuc2lvbnM/LnRyYW5zYWN0aW9uKXtcbiAgICBmaW5pc2hNZWNoYW5pY2FsVHJhbnNhY3Rpb24ocGFzcyxleHRlbnNpb25zLnRyYW5zYWN0aW9uLHdvcmtncm91cENvdW50cyk7XG4gICAgZGlzcGF0Y2gocGFzcyxwaXBlbGluZXMubWVhc3VyZUVuY2xvc3VyZSwxKTtcbiAgICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5idWlsZEVuY2xvc3VyZVJvd3MsTWF0aC5jZWlsKCh0ZXh0dXJlV29ya2dyb3VwQ291bnRbMV0qMTYpLzQpKTtcbiAgfVxuICBpZiAoaXNMYXN0U3RlcE9mRnJhbWUpIGRpc3BhdGNoKHBhc3MsIHBpcGVsaW5lcy5kcmF3TWVjaGFuaWNhbExpbmtzLCAxICsgd29ya2dyb3VwQ291bnRzLk1FTUJSQU5FKTtcbiAgaWYgKGlzTGFzdFN0ZXBPZkZyYW1lICYmIGVuY2xvc3VyZSkgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmRyYXdSZXNlcnZvaXIsIC4uLnRleHR1cmVXb3JrZ3JvdXBDb3VudCk7XG4gIGlmIChpc0xhc3RTdGVwT2ZGcmFtZSkgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmRyYXdDdWUsIDEpO1xuICBpZihpc0xhc3RTdGVwT2ZGcmFtZSAmJiBleHRlbnNpb25zPy5kcmF3Q29ydGV4KSBkaXNwYXRjaChwYXNzLGV4dGVuc2lvbnMuZHJhd0NvcnRleCx3b3JrZ3JvdXBDb3VudHMuTUVNQlJBTkUpO1xuICBpZihpc0xhc3RTdGVwT2ZGcmFtZSAmJiBleHRlbnNpb25zPy5kcmF3VGlwcykgZGlzcGF0Y2gocGFzcyxleHRlbnNpb25zLmRyYXdUaXBzLDEpO1xuICBwYXNzLmVuZCgpO1xuICBkZXZpY2UucXVldWUuc3VibWl0KFtlbmNvZGVyLmZpbmlzaCgpXSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5FbmNsb3N1cmUoXG4gIGRldmljZTogR1BVRGV2aWNlLFxuICBwaXBlbGluZXM6IFJldHVyblR5cGU8dHlwZW9mIGNyZWF0ZVNpbXVsYXRpb25QaXBlbGluZXM+LFxuICBiaW5kR3JvdXA6IEdQVUJpbmRHcm91cCxcbiAgY291bnRzOiB7IEFDVElOOiBudW1iZXI7IE1FTUJSQU5FOiBudW1iZXIgfSxcbiAgaGVpZ2h0OiBudW1iZXIsXG4gIHNlbnNvcnlHcm91cD86IEdQVUJpbmRHcm91cCxcbiAgaXRlcmF0aW9ucz0xXG4pIHtcbiAgY29uc3QgZW5jb2RlciA9IGRldmljZS5jcmVhdGVDb21tYW5kRW5jb2RlcigpO1xuICBjb25zdCBwYXNzID0gZW5jb2Rlci5iZWdpbkNvbXB1dGVQYXNzKCk7XG4gIHBhc3Muc2V0QmluZEdyb3VwKDAsIGJpbmRHcm91cCk7XG4gIGlmKHNlbnNvcnlHcm91cCkgcGFzcy5zZXRCaW5kR3JvdXAoMSxzZW5zb3J5R3JvdXApO1xuICBlbmNvZGVFbmNsb3N1cmUocGFzcywgcGlwZWxpbmVzLCBjb3VudHMsIGhlaWdodCxpdGVyYXRpb25zKTtcbiAgcGFzcy5lbmQoKTtcbiAgZGV2aWNlLnF1ZXVlLnN1Ym1pdChbZW5jb2Rlci5maW5pc2goKV0pO1xufVxuXG4vLyBGcm96ZW4tdGltZSBjb3JyZWN0aW9uOiBubyByZWFjdGlvbnMsIGFnZXMsIG1vdG9ycywgbWVtYnJhbmUgbW90aW9uIG9yIGFyZWFcbi8vIHByb2plY3Rpb24uIFRoZSBjYWxsZXIgdmVyaWZpZXMgdGhlIGZ1bGwgc3RhdGUgYWZ0ZXIgZWFjaCBib3VuZGVkIGJhdGNoLlxuZXhwb3J0IGZ1bmN0aW9uIHJ1bkNvbnRhY3RSZXBhaXIoXG4gIGRldmljZTogR1BVRGV2aWNlLFxuICBwaXBlbGluZXM6IFJldHVyblR5cGU8dHlwZW9mIGNyZWF0ZVNpbXVsYXRpb25QaXBlbGluZXM+LFxuICBiaW5kR3JvdXA6IEdQVUJpbmRHcm91cCxcbiAgY291bnRzOiB7IEFDVElOOiBudW1iZXI7IE1FTUJSQU5FOiBudW1iZXIgfSxcbiAgaGVpZ2h0OiBudW1iZXIsXG4gIGl0ZXJhdGlvbnM6IG51bWJlcixcbiAgc2Vuc29yeUdyb3VwPzogR1BVQmluZEdyb3VwXG4pIHtcbiAgY29uc3QgZW5jb2RlciA9IGRldmljZS5jcmVhdGVDb21tYW5kRW5jb2RlcigpLFxuICAgIHBhc3MgPSBlbmNvZGVyLmJlZ2luQ29tcHV0ZVBhc3MoKTtcbiAgcGFzcy5zZXRCaW5kR3JvdXAoMCwgYmluZEdyb3VwKTtcbiAgaWYoc2Vuc29yeUdyb3VwKSBwYXNzLnNldEJpbmRHcm91cCgxLHNlbnNvcnlHcm91cCk7XG4gIGRpc3BhdGNoKHBhc3MsIHBpcGVsaW5lcy5idWlsZEVuY2xvc3VyZVJvd3MsIE1hdGguY2VpbChoZWlnaHQgLyA0KSk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgaXRlcmF0aW9uczsgaSsrKSB7XG4gICAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmNvbnRhaW5GaWxhbWVudFBvaW50cywgY291bnRzLkFDVElOKTtcbiAgICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMuc25hcHNob3RNZWNoYW5pY3MsIGNvdW50cy5BQ1RJTiArIGNvdW50cy5NRU1CUkFORSk7XG4gICAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLmNvbnRhaW5GaWxhbWVudEJvbmRzLCBjb3VudHMuQUNUSU4pO1xuICB9XG4gIGRpc3BhdGNoKHBhc3MsIHBpcGVsaW5lcy5jb250YWluRmlsYW1lbnRQb2ludHMsIGNvdW50cy5BQ1RJTik7XG4gIHBhc3MuZW5kKCk7XG4gIGRldmljZS5xdWV1ZS5zdWJtaXQoW2VuY29kZXIuZmluaXNoKCldKTtcbn1cblxuZnVuY3Rpb24gZW5jb2RlRW5jbG9zdXJlKFxuICBwYXNzOiBHUFVDb21wdXRlUGFzc0VuY29kZXIsXG4gIHBpcGVsaW5lczogUmV0dXJuVHlwZTx0eXBlb2YgY3JlYXRlU2ltdWxhdGlvblBpcGVsaW5lcz4sXG4gIGNvdW50czogeyBBQ1RJTjogbnVtYmVyOyBNRU1CUkFORTogbnVtYmVyIH0sXG4gIGhlaWdodDogbnVtYmVyLFxuICBpdGVyYXRpb25zPTFcbikge1xuICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5tZWFzdXJlRW5jbG9zdXJlLDEpO1xuICBmb3IobGV0IGk9MDtpPGl0ZXJhdGlvbnM7aSsrKXtcbiAgICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy52b2x1bWVNb2JpbGl0eSxjb3VudHMuTUVNQlJBTkUpO1xuICAgIGRpc3BhdGNoKHBhc3MsIHBpcGVsaW5lcy5tZWFzdXJlRW5jbG9zdXJlLCAxKTtcbiAgICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5mcmVlemVNZW1icmFuZSxjb3VudHMuTUVNQlJBTkUpO1xuICAgIGRpc3BhdGNoKHBhc3MsIGk9PT0wP3BpcGVsaW5lcy5wcm9qZWN0RW5jbG9zdXJlQXJlYTpwaXBlbGluZXMucHJvamVjdEVuY2xvc3VyZVByZXNzdXJlLCBjb3VudHMuTUVNQlJBTkUpO1xuICB9XG4gIC8vIFJlZnJlc2ggdGhlIG1lYXN1cmVkIGFyZWEgYWZ0ZXIgcHJvamVjdGlvbiBmb3IgdGhlIG5leHQgcmVhY3Rpb24gc3RlcC5cbiAgZGlzcGF0Y2gocGFzcywgcGlwZWxpbmVzLm1lYXN1cmVFbmNsb3N1cmUsIDEpO1xuICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5wcm9qZWN0Um91bmRlZFZvbHVtZSxjb3VudHMuTUVNQlJBTkUpO1xuICBkaXNwYXRjaChwYXNzLHBpcGVsaW5lcy5tZWFzdXJlRW5jbG9zdXJlLDEpO1xuICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMuYnVpbGRFbmNsb3N1cmVSb3dzLCBNYXRoLmNlaWwoaGVpZ2h0IC8gNCkpO1xuICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMuY29udGFpbkZpbGFtZW50UG9pbnRzLCBjb3VudHMuQUNUSU4pO1xuICBmb3IgKGxldCBpdGVyYXRpb24gPSAwOyBpdGVyYXRpb24gPCAyOyBpdGVyYXRpb24rKykge1xuICAgIGRpc3BhdGNoKHBhc3MsIHBpcGVsaW5lcy5zbmFwc2hvdE1lY2hhbmljcywgY291bnRzLkFDVElOICsgY291bnRzLk1FTUJSQU5FKTtcbiAgICBkaXNwYXRjaChwYXNzLCBwaXBlbGluZXMuY29udGFpbkZpbGFtZW50Qm9uZHMsIGNvdW50cy5BQ1RJTik7XG4gIH1cbn1cbiIsIi8vIFNjaGVkdWxlcyBzaG9ydC1saXZlZCBwb2x5bWVyaXphdGlvbiBzaXRlcyBvbiB0aGUgbWVtYnJhbmUsIHNvIGxvY2FsIHByb3RydXNpb25zIHNwcm91dCBhbmQgcmV0cmFjdC5cbi8vIEVhY2ggc2xvdCBhbHRlcm5hdGVzIGJldHdlZW4gb24gKGEgc2l0ZSBhdCBhIGZpeGVkIG1lbWJyYW5lIHBvc2l0aW9uKSBhbmQgb2ZmLCB3aXRoIHJhbmRvbSBkdXJhdGlvbnMsXG4vLyBzbyB0aGUgbnVtYmVyIG9mIGFjdGl2ZSBzaXRlcyBmbHVjdHVhdGVzLiBPZmZzZXRzIGxhbmQgaW4gdGhlIGZyb250IDMwJTsgdGhlXG4vLyBHUFUgbWFwcyB0aGVtIGludG8gdGhlIHNlbGVjdGVkIHBvbGFyaXR5IGZyYW1lIHdpdGhvdXQgZXh0cmEgUk5HIGRyYXdzLlxuXG5leHBvcnQgY29uc3QgTUFYX1NQUk9VVF9TSVRFUyA9IDg7XG4vLyBoYWxmIG9mIHRoZSBmcm9udCByZWdpb24gd2hlcmUgc2l0ZXMgY2FuIGxhbmQsIGluIG5vcm1hbGl6ZWQgYXJjIGxlbmd0aCAoMC4xNSA9IGZyb250IDMwJSBvZiB0aGUgbWVtYnJhbmUpXG5jb25zdCBGUk9OVF9IQUxGX1dJRFRIID0gMC4xNTtcblxudHlwZSBTbG90ID0geyBjZW50ZXI6IG51bWJlcjsgb25VbnRpbDogbnVtYmVyOyBvZmZVbnRpbDogbnVtYmVyIH07XG5cbmV4cG9ydCBjbGFzcyBTcHJvdXRTY2hlZHVsZXIge1xuICBwcml2YXRlIHNsb3RzOiBTbG90W10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzdGFnZ2VyU3RlcHM6IG51bWJlcixcbiAgICBwcml2YXRlIHJhbmRvbSA9IE1hdGgucmFuZG9tXG4gICkge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUFYX1NQUk9VVF9TSVRFUzsgaSsrKSB7XG4gICAgICAvLyBzdGFnZ2VyIHRoZSBmaXJzdCBzd2l0Y2gtb24gb3ZlciBhIHdob2xlIG9uL29mZiBjeWNsZSBzbyB0aGUgc2l0ZXMgZG9uJ3QgYWxsIHN0YXJ0IHRvZ2V0aGVyXG4gICAgICB0aGlzLnNsb3RzLnB1c2goeyBjZW50ZXI6IDAsIG9uVW50aWw6IDAsIG9mZlVudGlsOiB0aGlzLnJhbmRvbSgpICogc3RhZ2dlclN0ZXBzIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIFdyaXRlcyBbY2VudGVyIChub3JtYWxpemVkIGFyYyBsZW5ndGgpLCBoYWxmV2lkdGggKG5vZGVzKSwgc3RyZW5ndGgsIDBdIHBlciBzbG90IGludG8gYG91dGAuXG4gIHVwZGF0ZShcbiAgICBzdGVwOiBudW1iZXIsXG4gICAgcGFyYW1zOiB7IHNwcm91dENvdW50OiBudW1iZXI7IHNwcm91dFdpZHRoOiBudW1iZXI7IHNwcm91dEZyb250QmlhczogbnVtYmVyOyBzcHJvdXRPblN0ZXBzOiBudW1iZXI7IHNwcm91dE9mZlN0ZXBzOiBudW1iZXIgfSxcbiAgICBvdXQ6IEZsb2F0MzJBcnJheVxuICApIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9TUFJPVVRfU0lURVM7IGkrKykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbaV07XG4gICAgICBpZiAoc3RlcCA+PSBzbG90Lm9mZlVudGlsICYmIHN0ZXAgPj0gc2xvdC5vblVudGlsKSB7XG4gICAgICAgIHNsb3QuY2VudGVyID0gc2FtcGxlQ2VudGVyKHBhcmFtcy5zcHJvdXRGcm9udEJpYXMsIHRoaXMucmFuZG9tKTtcbiAgICAgICAgc2xvdC5vblVudGlsID0gc3RlcCArIHBhcmFtcy5zcHJvdXRPblN0ZXBzICogKDAuNSArIHRoaXMucmFuZG9tKCkpO1xuICAgICAgICBzbG90Lm9mZlVudGlsID0gc2xvdC5vblVudGlsICsgcGFyYW1zLnNwcm91dE9mZlN0ZXBzICogKDAuNSArIHRoaXMucmFuZG9tKCkpO1xuICAgICAgfVxuICAgICAgY29uc3QgYWN0aXZlID0gaSA8IHBhcmFtcy5zcHJvdXRDb3VudCAmJiBzdGVwIDwgc2xvdC5vblVudGlsO1xuICAgICAgb3V0LnNldChbc2xvdC5jZW50ZXIsIHBhcmFtcy5zcHJvdXRXaWR0aCAqIDAuNSwgYWN0aXZlID8gMSA6IDAsIDBdLCBpICogNCk7XG4gICAgfVxuICB9XG59XG5cbi8vIE5lYXIgdGhlIGZyb250IChhcmMgbGVuZ3RoIDApIHdpdGggcHJvYmFiaWxpdHkgYGZyb250Qmlhc2AsIGFueXdoZXJlIGluIHRoZSBmcm9udCByZWdpb24gb3RoZXJ3aXNlLlxuZnVuY3Rpb24gc2FtcGxlQ2VudGVyKGZyb250QmlhczogbnVtYmVyLCByYW5kb206ICgpID0+IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBvZmZzZXQgPSAocmFuZG9tKCkgLSAwLjUpICogMiAqIEZST05UX0hBTEZfV0lEVEg7XG4gIGlmIChyYW5kb20oKSA8IGZyb250Qmlhcykge1xuICAgIGNvbnN0IGdhdXNzaWFuID0gTWF0aC5zcXJ0KC0yICogTWF0aC5sb2coMSAtIHJhbmRvbSgpKSkgKiBNYXRoLmNvcygyICogTWF0aC5QSSAqIHJhbmRvbSgpKTtcbiAgICBvZmZzZXQgPSBNYXRoLm1heCgtRlJPTlRfSEFMRl9XSURUSCwgTWF0aC5taW4oRlJPTlRfSEFMRl9XSURUSCwgZ2F1c3NpYW4gKiAwLjA4KSk7XG4gIH1cbiAgcmV0dXJuIChvZmZzZXQgKyAxKSAlIDE7XG59XG4iLCIvLyBQdXJlIGZ1bGwtc25hcHNob3QgZGlhZ25vc3RpY3MuIFJ1bnMgaW4gdGhlIGJvdW5kZWQgd29ya2VyLCB3aXRoIG5vIERPTSBvclxuLy8gR1BVIGFjY2Vzcy4gR2VvbWV0cnkgY2hlY2tzLCB0b3BvbG9neSB3YWxrcyBhbmQgY291bnRlciBzZW1hbnRpY3MgYXJlIHNoYXJlZFxuLy8gYnkgbGl2ZSBkaWFnbm9zdGljcyBhbmQgZXZlcnkgZm9yY2VkIHNjaWVudGlmaWMtYXNzYXkgY2hlY2twb2ludC5cbmltcG9ydCB7IHBvbHlnb25PY2N1cGFuY3ksIHBvbHlnb25Cb25kQ3Jvc3NpbmcsIHBvbHlnb25Mb29wcyB9IGZyb20gXCIuL29jY3VwYW5jeVwiO1xuXG5jb25zdCBTRUdNRU5UX1dPUkRTID0gMTA7IC8vIGlkLCBzdWJ0eXBlLCBwb3NpdGlvbigyKSwgb3JpZW50YXRpb24oMiksIHRhaWwsIGhlYWQsIGFyY19sZW5ndGgsIGFnZVxuY29uc3QgVEFJTCA9IDY7XG5jb25zdCBIRUFEID0gNztcblxuLy8gbXVzdCBtYXRjaCB0aGUgVEVMRU1FVFJZXyogaW5kaWNlcyBpbiBzaW11bGF0ZS53Z3NsXG5leHBvcnQgY29uc3QgVEVMRU1FVFJZX0NPVU5URVJTID0gW1xuICBcImNhbmRpZGF0ZXNcIiwgLy8gZnJlZSBtb25vbWVycyBpbiB0aGUgcG9seW1lcml6YXRpb24gZmllbGRcbiAgXCJuZWlnaGJvckZvdW5kXCIsIC8vIC4uLiB0aGF0IHNhdyBhbiBhdmFpbGFibGUgaGVhZCBvciBtb25vbWVyIG5lYXJieVxuICBcInBhc3NlZFByb2JcIiwgLy8gLi4uIGFuZCBwYXNzZWQgdGhlIGJpbmQgcHJvYmFiaWxpdHlcbiAgXCJib3VuZFwiLCAvLyAuLi4gYW5kIHdvbiBib3RoIGxvY2tzXG4gIFwidW5ib3VuZFwiLCAvLyBtaW51cy1lbmQgZGVwb2x5bWVyaXphdGlvbnNcbiAgXCJlbG9uZ2F0ZWRcIiwgLy8gYmluZHMgb250byBhbiBleGlzdGluZyBmaWxhbWVudCdzIHBsdXMgZW5kIChib3VuZCBtaW51cyBlbG9uZ2F0ZWQgPSBuZXcgZGltZXJzKVxuICBcImhlYWRzSW5GaWVsZFwiLCAvLyBwbHVzIGVuZHMgaW4gdGhlIHBvbHltZXJpemF0aW9uIGZpZWxkLCBpLmUuIGFibGUgdG8gZWxvbmdhdGVcbiAgXCJoZWFkRm91bmRcIiwgLy8gY2FuZGlkYXRlcyB0aGF0IHNhdyBzdWNoIGEgcGx1cyBlbmQgbmVhcmJ5XG4gIFwiYnJhbmNoZWRcIiwgLy8gbmV3IGJyYW5jaGVzIG51Y2xlYXRlZCBvbiB0aGUgc2lkZSBvZiBhIGZpbGFtZW50IChsYW1lbGxpcG9kaXVtIGZpZWxkKVxuICBcImRlYnJhbmNoZWRcIiwgLy8gYnJhbmNoZXMgdGhhdCBjYW1lIG9mZiB0aGVpciBtb3RoZXJcbiAgXCJwb2ludENvbnRhY3RzXCIsXG4gIFwiYm9uZENvbnRhY3RzXCIsXG4gIFwicmVhck1pbnVzTG9zc1wiLFxuICBcImZyb250TWludXNMb3NzXCIsXG4gIFwicmVhclBsdXNMb3NzXCIsXG4gIFwidGV0aGVyUmVsZWFzZWRcIixcbl0gYXMgY29uc3Q7XG5cbnR5cGUgQ291bnRlcnMgPSBSZWNvcmQ8KHR5cGVvZiBURUxFTUVUUllfQ09VTlRFUlMpW251bWJlcl0sIG51bWJlcj47XG5cbmV4cG9ydCB0eXBlIEFjdGluU3RhdHMgPSB7XG4gIHJ1bjogc3RyaW5nO1xuICBmcmFtZTogbnVtYmVyO1xuICBzdGVwOiBudW1iZXI7XG4gIGFjdGluQ291bnQ6IG51bWJlcjtcbiAgbW9ub21lcnM6IG51bWJlcjtcbiAgZmlsYW1lbnRzOiBudW1iZXI7XG4gIGJyYW5jaGVzOiBudW1iZXI7IC8vIGZpbGFtZW50cyBoYW5naW5nIG9mZiB0aGUgc2lkZSBvZiBhbm90aGVyIG9uZVxuICBpblBvbHltZXI6IG51bWJlcjtcbiAgcG9zdGVyaW9yUG9seW1lckJlYWRzOiBudW1iZXI7IC8vIGxlZ2FjeSBtYXJrZXIteCBoYWxmLCBub3QgdGhlIGN1cnJlbnQgZ2VvbWV0cmljIHBvbGFyaXR5IGZyYW1lXG4gIGluc2lkZVBvbHltZXJCZWFkczogbnVtYmVyO1xuICBpbnNpZGVNb25vbWVyQmVhZHM6IG51bWJlcjtcbiAgZ0FjdGluTW9kZTogXCJ3ZWxsLW1peGVkXCIgfCBcInBhcnRpY2xlc1wiO1xuICBnQWN0aW5BbW91bnQ6IG51bWJlcjtcbiAgZ0FjdGluQ29uY2VudHJhdGlvbjogbnVtYmVyO1xuICBhY3RpbkJhbGFuY2VFcnJvcjogbnVtYmVyO1xuICBjcm9zc2luZ0ZpbGFtZW50Qm9uZHM6IG51bWJlcjtcbiAgbWVhblBvbHltZXJBZ2U6IG51bWJlcjtcbiAgbWF4UG9seW1lckFnZTogbnVtYmVyO1xuICBtZWFuTGVuZ3RoOiBudW1iZXI7XG4gIG1lZGlhbkxlbmd0aDogbnVtYmVyO1xuICBwOTBMZW5ndGg6IG51bWJlcjtcbiAgbWF4TGVuZ3RoOiBudW1iZXI7XG4gIC8vIGZpbGFtZW50IGNvdW50cyBwZXIgbGVuZ3RoIGJpbjogMiwgMy00LCA1LTgsIDktMTYsIDE3LTMyLCAzMy02NCwgNjUrXG4gIGhpc3RvZ3JhbTogbnVtYmVyW107XG4gIG1lZGlhbkJvbmRMZW5ndGg6IG51bWJlcjsgLy8gaW4gdW5pdHMgb2YgdGhlIGFjdGluIHJlc3QgbGVuZ3RoXG4gIG1lZGlhbkJlbmRBbmdsZTogbnVtYmVyOyAvLyBkZWdyZWVzIGJldHdlZW4gY29uc2VjdXRpdmUgYm9uZHMgb2YgYSBmaWxhbWVudDsgbG93ID0gc3RpZmZcbiAgYnJva2VuTGlua3M6IG51bWJlcjsgLy8gYS5oZWFkID0gYiBidXQgYi50YWlsICE9IGFcbiAgY3ljbGVzOiBudW1iZXI7XG4gIHBlclN0ZXA6IENvdW50ZXJzOyAvLyBldmVudCByYXRlcyBzaW5jZSB0aGUgcHJldmlvdXMgc2FtcGxlXG4gIGNlbGw6IENlbGxTaGFwZTtcbiAgZGlhZ25vc3RpY0tpbmQ/OiBcInNpbXVsYXRpb25cIiB8IFwiY29udGFjdC1yZWNoZWNrXCI7XG59O1xuXG4vLyBtZW1icmFuZSBzaGFwZSBpbiBwaXhlbHM7IG5vZGUgMCBpcyB0aGUgZnJvbnQgKHRoZSByaWdodCBzaWRlIGF0IHJlc2V0KSwgbm9kZSBjb3VudCAvIDIgdGhlIHJlYXJcbmV4cG9ydCB0eXBlIENlbGxTaGFwZSA9IHtcbiAgbGVmdDogbnVtYmVyOyAvLyBsZWZ0bW9zdCBtZW1icmFuZSB4XG4gIHJpZ2h0OiBudW1iZXI7IC8vIHJpZ2h0bW9zdCBtZW1icmFuZSB4XG4gIHRvcDogbnVtYmVyO1xuICBib3R0b206IG51bWJlcjtcbiAgZnJvbnRYOiBudW1iZXI7XG4gIHJlYXJYOiBudW1iZXI7XG4gIGNlbnRyb2lkWDogbnVtYmVyO1xuICBjZW50cm9pZFk6IG51bWJlcjtcbiAgbGVuZ3RoOiBudW1iZXI7IC8vIGZyb250IG5vZGUgdG8gcmVhciBub2RlXG4gIGFyZWE6IG51bWJlcjsgLy8gcmVsYXRpdmUgdG8gdGhlIGFyZWEgYXQgcmVzZXRcbiAgLy8gbWVhbiBtZW1icmFuZSBlZGdlIGxlbmd0aCBpbiB1bml0cyBvZiB0aGUgcmVzdCBsZW5ndGgsIG92ZXIgdGhlIHF1YXJ0ZXIgb2YgdGhlIG5vZGVzIGFyb3VuZCB0aGUgZnJvbnQgYW5kIHRoZSByZWFyXG4gIGZyb250U3BhY2luZzogbnVtYmVyO1xuICByZWFyU3BhY2luZzogbnVtYmVyO1xuICBsb29wczogbnVtYmVyOyAvLyBjbG9zZWQgbG9vcHMgZm91bmQgYnkgZm9sbG93aW5nIHRhaWwgbGlua3MgZnJvbSB1bnZpc2l0ZWQgdmVydGljZXNcbiAgbWVtYnJhbmVCcm9rZW5MaW5rczogbnVtYmVyOyAvLyB2ZXJ0aWNlcyBpIHdpdGggaGVhZCh0YWlsKGkpKSAhPT0gaSBvciB0YWlsKGhlYWQoaSkpICE9PSBpXG4gIC8vIG9uZSBlbnRyeSBwZXIgY2xvc2VkIGxvb3AsIHNpZ25lZCBhcmVhIHJlbGF0aXZlIHRvIHJlc3RBcmVhLCBsYXJnZXN0IHxhcmVhfCBmaXJzdFxuICBsb29wQXJlYXM6IHsgdmVydGljZXM6IG51bWJlcjsgYXJlYTogbnVtYmVyIH1bXTtcbn07XG5cbmNvbnN0IEhJU1RPR1JBTV9FREdFUyA9IFsyLCA0LCA4LCAxNiwgMzIsIDY0XTtcblxuZXhwb3J0IGNsYXNzIFRlbGVtZXRyeUFuYWx5c2lzIHtcbiAgcHJpdmF0ZSBsYXN0Q291bnRlcnM6IG51bWJlcltdIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFN0ZXAgPSAwO1xuICAvLyBleHBsaWNpdCBmaWVsZHMgcmF0aGVyIHRoYW4gY29uc3RydWN0b3IgcGFyYW1ldGVyIHByb3BlcnRpZXM6IHRoZSBtb2R1bGVcbiAgLy8gc3RheXMgbG9hZGFibGUgYnkgbm9kZSdzIHR5cGUtc3RyaXBwaW5nIHRlc3QgcnVubmVyXG4gIHByaXZhdGUgYWN0aW5Db3VudDogbnVtYmVyO1xuICBwcml2YXRlIG1lbWJyYW5lQ291bnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSBtZW1icmFuZVJlc3RMZW5ndGg6IG51bWJlcjtcbiAgcHJpdmF0ZSBydW46IHN0cmluZztcbiAgcHJpdmF0ZSB3ZWxsTWl4ZWQ6IGJvb2xlYW47XG5cbiAgY29uc3RydWN0b3IoYWN0aW5Db3VudDogbnVtYmVyLCBtZW1icmFuZUNvdW50OiBudW1iZXIsIG1lbWJyYW5lUmVzdExlbmd0aDogbnVtYmVyLCBydW46IHN0cmluZywgd2VsbE1peGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLmFjdGluQ291bnQgPSBhY3RpbkNvdW50O1xuICAgIHRoaXMubWVtYnJhbmVDb3VudCA9IG1lbWJyYW5lQ291bnQ7XG4gICAgdGhpcy5tZW1icmFuZVJlc3RMZW5ndGggPSBtZW1icmFuZVJlc3RMZW5ndGg7XG4gICAgdGhpcy5ydW4gPSBydW47XG4gICAgdGhpcy53ZWxsTWl4ZWQgPSB3ZWxsTWl4ZWQ7XG4gIH1cblxuICByZXNldCgpIHtcbiAgICB0aGlzLmxhc3RDb3VudGVycyA9IG51bGw7XG4gICAgdGhpcy5sYXN0U3RlcCA9IDA7XG4gIH1cblxuICAvLyBSZXN0IGxlbmd0aCBhbmQgY291bnRzIGNhbiBkaWZmZXIgcGVyIGNlbGwgYW5kIGNoYW5nZSBhdCBydW4gdGltZTsgdGhlXG4gIC8vIHBlci1zdGVwIGNvdW50ZXIgaGlzdG9yeSBpcyBkZWxpYmVyYXRlbHkgcHJlc2VydmVkLlxuICBjb25maWd1cmUoYWN0aW5Db3VudDogbnVtYmVyLCBtZW1icmFuZUNvdW50OiBudW1iZXIsIG1lbWJyYW5lUmVzdExlbmd0aDogbnVtYmVyKSB7XG4gICAgdGhpcy5hY3RpbkNvdW50ID0gYWN0aW5Db3VudDtcbiAgICB0aGlzLm1lbWJyYW5lQ291bnQgPSBtZW1icmFuZUNvdW50O1xuICAgIHRoaXMubWVtYnJhbmVSZXN0TGVuZ3RoID0gbWVtYnJhbmVSZXN0TGVuZ3RoO1xuICB9XG5cbiAgYW5hbHl6ZShcbiAgICBhY3RpbjogQXJyYXlCdWZmZXIsXG4gICAgbWVtYnJhbmVEYXRhOiBBcnJheUJ1ZmZlcixcbiAgICBjb3VudGVyRGF0YTogQXJyYXlCdWZmZXIsXG4gICAgZnJhbWU6IG51bWJlcixcbiAgICBzdGVwOiBudW1iZXIsXG4gICAgZXF1aWxpYnJpdW1MaW5lRGlzdGFuY2U6IG51bWJlcixcbiAgICB2ZXJpZmljYXRpb24gPSBmYWxzZVxuICApIHtcbiAgICBjb25zdCBwcmV2aW91c0NvdW50ZXJzID0gdGhpcy5sYXN0Q291bnRlcnMsXG4gICAgICBwcmV2aW91c1N0ZXAgPSB0aGlzLmxhc3RTdGVwO1xuICAgIGNvbnN0IHdvcmRzID0gbmV3IFVpbnQzMkFycmF5KGFjdGluKTtcbiAgICBjb25zdCBmbG9hdHMgPSBuZXcgRmxvYXQzMkFycmF5KHdvcmRzLmJ1ZmZlcik7XG4gICAgY29uc3QgY291bnRlcnMgPSBBcnJheS5mcm9tKG5ldyBVaW50MzJBcnJheShjb3VudGVyRGF0YSkpO1xuICAgIGNvbnN0IG1lbWJyYW5lID0gbmV3IEZsb2F0MzJBcnJheShtZW1icmFuZURhdGEpO1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLmNlbGxTaGFwZShtZW1icmFuZSk7XG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmNvbXB1dGUod29yZHMsIGZsb2F0cywgY291bnRlcnMsIGZyYW1lLCBzdGVwLCBlcXVpbGlicml1bUxpbmVEaXN0YW5jZSwgY2VsbCk7XG4gICAgLy8gZnVzaW9uL3NjaXNzaW9uIGNhbiByZS1saW5rIHRoZSBtZW1icmFuZSBpbnRvIHNldmVyYWwgbG9vcHMsIHNvIGV2ZXJ5XG4gICAgLy8gcG9seWdvbiBwcmVkaWNhdGUgZm9sbG93cyB0YWlsIGxpbmtzIGluc3RlYWQgb2YgaW5kZXggb3JkZXJcbiAgICBjb25zdCBpbnNpZGUgPSBwb2x5Z29uT2NjdXBhbmN5KG1lbWJyYW5lLCBTRUdNRU5UX1dPUkRTLCB0aGlzLndlbGxNaXhlZCwgeyBsaW5rczogdHJ1ZSB9KTtcbiAgICBjb25zdCBjcm9zc2luZyA9IHRoaXMud2VsbE1peGVkID8gcG9seWdvbkJvbmRDcm9zc2luZyhtZW1icmFuZSwgU0VHTUVOVF9XT1JEUywgeyBsaW5rczogdHJ1ZSB9KSA6IG51bGw7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmFjdGluQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZGlzY29ubmVjdGVkID0gd29yZHNbaSAqIFNFR01FTlRfV09SRFMgKyBUQUlMXSA9PT0gaSAmJiB3b3Jkc1tpICogU0VHTUVOVF9XT1JEUyArIEhFQURdID09PSBpO1xuICAgICAgaWYgKHRoaXMud2VsbE1peGVkICYmIGRpc2Nvbm5lY3RlZCkgY29udGludWU7IC8vIHJlc2Vydm9pciBlbnRyaWVzIGhhdmUgbm8gc3BhdGlhbCBjb29yZGluYXRlc1xuICAgICAgY29uc3QgdGFpbCA9IHdvcmRzW2kgKiBTRUdNRU5UX1dPUkRTICsgVEFJTF07XG4gICAgICBpZiAoXG4gICAgICAgIGNyb3NzaW5nICYmXG4gICAgICAgIHRhaWwgIT09IGkgJiZcbiAgICAgICAgY3Jvc3NpbmcoZmxvYXRzW2kgKiBTRUdNRU5UX1dPUkRTICsgMl0sIGZsb2F0c1tpICogU0VHTUVOVF9XT1JEUyArIDNdLCBmbG9hdHNbdGFpbCAqIFNFR01FTlRfV09SRFMgKyAyXSwgZmxvYXRzW3RhaWwgKiBTRUdNRU5UX1dPUkRTICsgM10pXG4gICAgICApXG4gICAgICAgIHN0YXRzLmNyb3NzaW5nRmlsYW1lbnRCb25kcysrO1xuICAgICAgaWYgKCFpbnNpZGUoZmxvYXRzW2kgKiBTRUdNRU5UX1dPUkRTICsgMl0sIGZsb2F0c1tpICogU0VHTUVOVF9XT1JEUyArIDNdKSkgY29udGludWU7XG4gICAgICBpZiAod29yZHNbaSAqIFNFR01FTlRfV09SRFMgKyBUQUlMXSA9PT0gaSAmJiB3b3Jkc1tpICogU0VHTUVOVF9XT1JEUyArIEhFQURdID09PSBpKSBzdGF0cy5pbnNpZGVNb25vbWVyQmVhZHMrKztcbiAgICAgIGVsc2Ugc3RhdHMuaW5zaWRlUG9seW1lckJlYWRzKys7XG4gICAgfVxuICAgIHN0YXRzLmdBY3RpbkNvbmNlbnRyYXRpb24gPSB0aGlzLndlbGxNaXhlZCA/IHN0YXRzLmdBY3RpbkFtb3VudCAvICgoY2VsbC5hcmVhICogKHRoaXMubWVtYnJhbmVDb3VudCAqIHRoaXMubWVtYnJhbmVSZXN0TGVuZ3RoKSAqKiAyKSAvICg0ICogTWF0aC5QSSkpIDogMDtcbiAgICBzdGF0cy5kaWFnbm9zdGljS2luZCA9IHZlcmlmaWNhdGlvbiA/IFwiY29udGFjdC1yZWNoZWNrXCIgOiBcInNpbXVsYXRpb25cIjtcbiAgICBpZiAodmVyaWZpY2F0aW9uKSB7XG4gICAgICB0aGlzLmxhc3RDb3VudGVycyA9IHByZXZpb3VzQ291bnRlcnM7XG4gICAgICB0aGlzLmxhc3RTdGVwID0gcHJldmlvdXNTdGVwO1xuICAgIH1cbiAgICByZXR1cm4gc3RhdHM7XG4gIH1cblxuICAvLyBNZW1icmFuZSBlZGdlcyBmb2xsb3cgdGhlIHJ1bnRpbWUgdGFpbCBsaW5rczogYWZ0ZXIgZnVzaW9uL3NjaXNzaW9uIHRoZVxuICAvLyBzYW1lIGJ1ZmZlciBob2xkcyBvbmUgb3V0ZXIgbG9vcCBwbHVzIGlubmVyIGxvb3BzIG9mIG9wcG9zaXRlIHdpbmRpbmcsIHNvXG4gIC8vIHRoZSBzaWduZWQgc2hvZWxhY2Ugc3VtIG92ZXIgYWxsIGxpbmsgZWRnZXMgaXMgdGhlIGN5dG9wbGFzbSBhcmVhIChvdXRlclxuICAvLyBtaW51cyBpbm5lcikgYW5kIHRoZSBjZW50cm9pZCBpcyB0aGUgY3l0b3BsYXNtIGNlbnRyb2lkLiBUaGUgbGVnYWN5IGZpZWxkc1xuICAvLyBmcm9udFgsIHJlYXJYLCBsZW5ndGgsIGZyb250U3BhY2luZyBhbmQgcmVhclNwYWNpbmcgc3RheSBpbmRleC1iYXNlZC5cbiAgcHJpdmF0ZSBjZWxsU2hhcGUoZmxvYXRzOiBGbG9hdDMyQXJyYXkpOiBDZWxsU2hhcGUge1xuICAgIGNvbnN0IG4gPSB0aGlzLm1lbWJyYW5lQ291bnQ7XG4gICAgY29uc3Qgd29yZHMgPSBuZXcgVWludDMyQXJyYXkoZmxvYXRzLmJ1ZmZlciwgZmxvYXRzLmJ5dGVPZmZzZXQsIGZsb2F0cy5sZW5ndGgpO1xuICAgIGNvbnN0IHggPSAoaTogbnVtYmVyKSA9PiBmbG9hdHNbaSAqIFNFR01FTlRfV09SRFMgKyAyXTtcbiAgICBjb25zdCB5ID0gKGk6IG51bWJlcikgPT4gZmxvYXRzW2kgKiBTRUdNRU5UX1dPUkRTICsgM107XG4gICAgY29uc3QgcmVzdEFyZWEgPSAobiAqIHRoaXMubWVtYnJhbmVSZXN0TGVuZ3RoKSAqKiAyIC8gKDQgKiBNYXRoLlBJKTtcbiAgICBsZXQgbGVmdCA9IEluZmluaXR5O1xuICAgIGxldCByaWdodCA9IC1JbmZpbml0eTtcbiAgICBsZXQgdG9wID0gSW5maW5pdHk7XG4gICAgbGV0IGJvdHRvbSA9IC1JbmZpbml0eTtcbiAgICAvLyBhcmVhLXdlaWdodGVkIGNlbnRyb2lkIChzaG9lbGFjZSkgb3ZlciBhbGwgbGluayBlZGdlc1xuICAgIGxldCBhcmVhID0gMDtcbiAgICBsZXQgY3ggPSAwO1xuICAgIGxldCBjeSA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGxlZnQgPSBNYXRoLm1pbihsZWZ0LCB4KGkpKTtcbiAgICAgIHJpZ2h0ID0gTWF0aC5tYXgocmlnaHQsIHgoaSkpO1xuICAgICAgdG9wID0gTWF0aC5taW4odG9wLCB5KGkpKTtcbiAgICAgIGJvdHRvbSA9IE1hdGgubWF4KGJvdHRvbSwgeShpKSk7XG4gICAgICBjb25zdCB0YWlsID0gd29yZHNbaSAqIFNFR01FTlRfV09SRFMgKyBUQUlMXTtcbiAgICAgIGlmICh0YWlsID09PSBpIHx8IHRhaWwgPj0gbikgY29udGludWU7IC8vIGZyZWUgdmVydGV4IG9yIGRlYWQgbGluazogbm8gZWRnZVxuICAgICAgY29uc3QgY3Jvc3MgPSB4KGkpICogeSh0YWlsKSAtIHgodGFpbCkgKiB5KGkpO1xuICAgICAgYXJlYSArPSBjcm9zcyAvIDI7XG4gICAgICBjeCArPSAoeChpKSArIHgodGFpbCkpICogY3Jvc3M7XG4gICAgICBjeSArPSAoeShpKSArIHkodGFpbCkpICogY3Jvc3M7XG4gICAgfVxuICAgIGNvbnN0IHRvcG9sb2d5ID0gcG9seWdvbkxvb3BzKGZsb2F0cywgU0VHTUVOVF9XT1JEUywgbik7XG4gICAgY29uc3QgbG9vcEFyZWFzID0gdG9wb2xvZ3kubG9vcEFyZWFzLm1hcCgobG9vcCkgPT4gKHsgdmVydGljZXM6IGxvb3AudmVydGljZXMsIGFyZWE6IGxvb3AuYXJlYSAvIHJlc3RBcmVhIH0pKTtcbiAgICBjb25zdCByZWFyID0gbiA+PiAxO1xuICAgIGNvbnN0IHF1YXJ0ZXJTcGFjaW5nID0gKGNlbnRlcjogbnVtYmVyKSA9PiB7XG4gICAgICBsZXQgc3VtID0gMDtcbiAgICAgIGZvciAobGV0IGsgPSAtKG4gPj4gMyk7IGsgPCBuID4+IDM7IGsrKykge1xuICAgICAgICBjb25zdCBpID0gKGNlbnRlciArIGsgKyBuKSAlIG47XG4gICAgICAgIGNvbnN0IGogPSAoaSArIDEpICUgbjtcbiAgICAgICAgc3VtICs9IE1hdGguaHlwb3QoeChqKSAtIHgoaSksIHkoaikgLSB5KGkpKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBzdW0gLyAobiA+PiAyKSAvIHRoaXMubWVtYnJhbmVSZXN0TGVuZ3RoO1xuICAgIH07XG4gICAgcmV0dXJuIHtcbiAgICAgIGxlZnQsXG4gICAgICByaWdodCxcbiAgICAgIHRvcCxcbiAgICAgIGJvdHRvbSxcbiAgICAgIGZyb250WDogeCgwKSxcbiAgICAgIHJlYXJYOiB4KHJlYXIpLFxuICAgICAgY2VudHJvaWRYOiBjeCAvICg2ICogYXJlYSksXG4gICAgICBjZW50cm9pZFk6IGN5IC8gKDYgKiBhcmVhKSxcbiAgICAgIGxlbmd0aDogTWF0aC5oeXBvdCh4KDApIC0geChyZWFyKSwgeSgwKSAtIHkocmVhcikpLFxuICAgICAgYXJlYTogTWF0aC5hYnMoYXJlYSkgLyByZXN0QXJlYSxcbiAgICAgIGZyb250U3BhY2luZzogcXVhcnRlclNwYWNpbmcoMCksXG4gICAgICByZWFyU3BhY2luZzogcXVhcnRlclNwYWNpbmcocmVhciksXG4gICAgICBsb29wczogdG9wb2xvZ3kubG9vcHMsXG4gICAgICBtZW1icmFuZUJyb2tlbkxpbmtzOiB0b3BvbG9neS5icm9rZW5MaW5rcyxcbiAgICAgIGxvb3BBcmVhcyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlKHdvcmRzOiBVaW50MzJBcnJheSwgZmxvYXRzOiBGbG9hdDMyQXJyYXksIGNvdW50ZXJzOiBudW1iZXJbXSwgZnJhbWU6IG51bWJlciwgc3RlcDogbnVtYmVyLCByZXN0TGVuZ3RoOiBudW1iZXIsIGNlbGw6IENlbGxTaGFwZSk6IEFjdGluU3RhdHMge1xuICAgIGNvbnN0IG4gPSB0aGlzLmFjdGluQ291bnQ7XG4gICAgY29uc3QgdmlzaXRlZCA9IG5ldyBVaW50OEFycmF5KG4pO1xuICAgIGNvbnN0IGxlbmd0aHM6IG51bWJlcltdID0gW107XG4gICAgbGV0IG1vbm9tZXJzID0gMDtcbiAgICBsZXQgYnJva2VuTGlua3MgPSAwO1xuICAgIGxldCBjeWNsZXMgPSAwO1xuICAgIGxldCBicmFuY2hlcyA9IDA7XG4gICAgbGV0IHBvc3RlcmlvclBvbHltZXJCZWFkcyA9IDA7XG4gICAgbGV0IGFnZVN1bSA9IDAsXG4gICAgICBtYXhBZ2UgPSAwO1xuICAgIGNvbnN0IGJvbmRMZW5ndGhzOiBudW1iZXJbXSA9IFtdO1xuICAgIGNvbnN0IGJlbmRBbmdsZXM6IG51bWJlcltdID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgdGFpbCA9IHdvcmRzW2kgKiBTRUdNRU5UX1dPUkRTICsgVEFJTF07XG4gICAgICBjb25zdCBoZWFkID0gd29yZHNbaSAqIFNFR01FTlRfV09SRFMgKyBIRUFEXTtcbiAgICAgIGlmICh0YWlsID09PSBpICYmIGhlYWQgPT09IGkpIHtcbiAgICAgICAgbW9ub21lcnMrKztcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBhZ2UgPSBmbG9hdHNbaSAqIFNFR01FTlRfV09SRFMgKyA5XTtcbiAgICAgIGFnZVN1bSArPSBhZ2U7XG4gICAgICBtYXhBZ2UgPSBNYXRoLm1heChtYXhBZ2UsIGFnZSk7XG4gICAgICBpZiAoZmxvYXRzW2kgKiBTRUdNRU5UX1dPUkRTICsgMl0gPCAoY2VsbC5mcm9udFggKyBjZWxsLnJlYXJYKSAvIDIpIHBvc3RlcmlvclBvbHltZXJCZWFkcysrO1xuICAgICAgaWYgKGhlYWQgIT09IGkgJiYgd29yZHNbaGVhZCAqIFNFR01FTlRfV09SRFMgKyBUQUlMXSAhPT0gaSkge1xuICAgICAgICBicm9rZW5MaW5rcysrO1xuICAgICAgfVxuICAgICAgLy8gYSBicmFuY2ggcm9vdCdzIHRhaWwgaXMgaXRzIG1vdGhlciwgd2hvc2UgaGVhZCBwb2ludHMgZWxzZXdoZXJlIGFsb25nIHRoZSBtb3RoZXIgZmlsYW1lbnRcbiAgICAgIGNvbnN0IGlzQnJhbmNoUm9vdCA9IHRhaWwgIT09IGkgJiYgd29yZHNbdGFpbCAqIFNFR01FTlRfV09SRFMgKyBIRUFEXSAhPT0gaTtcbiAgICAgIGlmICh0YWlsICE9PSBpICYmICFpc0JyYW5jaFJvb3QpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBicmFuY2hlcyArPSBpc0JyYW5jaFJvb3QgPyAxIDogMDtcbiAgICAgIC8vIGEgbWludXMgZW5kIG9yIGJyYW5jaCByb290OiB3YWxrIHRvIHRoZSBwbHVzIGVuZFxuICAgICAgbGV0IGxlbmd0aCA9IDE7XG4gICAgICBsZXQgY3VycmVudCA9IGk7XG4gICAgICBsZXQgcHJldkR4ID0gMDtcbiAgICAgIGxldCBwcmV2RHkgPSAwO1xuICAgICAgdmlzaXRlZFtpXSA9IDE7XG4gICAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgICBjb25zdCBuZXh0ID0gd29yZHNbY3VycmVudCAqIFNFR01FTlRfV09SRFMgKyBIRUFEXTtcbiAgICAgICAgaWYgKG5leHQgPT09IGN1cnJlbnQpIGJyZWFrO1xuICAgICAgICBpZiAodmlzaXRlZFtuZXh0XSkge1xuICAgICAgICAgIGN5Y2xlcysrO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGR4ID0gZmxvYXRzW25leHQgKiBTRUdNRU5UX1dPUkRTICsgMl0gLSBmbG9hdHNbY3VycmVudCAqIFNFR01FTlRfV09SRFMgKyAyXTtcbiAgICAgICAgY29uc3QgZHkgPSBmbG9hdHNbbmV4dCAqIFNFR01FTlRfV09SRFMgKyAzXSAtIGZsb2F0c1tjdXJyZW50ICogU0VHTUVOVF9XT1JEUyArIDNdO1xuICAgICAgICBib25kTGVuZ3Rocy5wdXNoKE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgICAgIGlmIChsZW5ndGggPiAxKSB7XG4gICAgICAgICAgYmVuZEFuZ2xlcy5wdXNoKChNYXRoLmFicyhNYXRoLmF0YW4yKHByZXZEeCAqIGR5IC0gcHJldkR5ICogZHgsIHByZXZEeCAqIGR4ICsgcHJldkR5ICogZHkpKSAqIDE4MCkgLyBNYXRoLlBJKTtcbiAgICAgICAgfVxuICAgICAgICBwcmV2RHggPSBkeDtcbiAgICAgICAgcHJldkR5ID0gZHk7XG4gICAgICAgIHZpc2l0ZWRbbmV4dF0gPSAxO1xuICAgICAgICBjdXJyZW50ID0gbmV4dDtcbiAgICAgICAgbGVuZ3RoKys7XG4gICAgICB9XG4gICAgICBsZW5ndGhzLnB1c2gobGVuZ3RoKTtcbiAgICB9XG5cbiAgICBsZW5ndGhzLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgICBjb25zdCBpblBvbHltZXIgPSBsZW5ndGhzLnJlZHVjZSgoc3VtLCBsKSA9PiBzdW0gKyBsLCAwKTtcbiAgICBjb25zdCBoaXN0b2dyYW0gPSBuZXcgQXJyYXkoSElTVE9HUkFNX0VER0VTLmxlbmd0aCArIDEpLmZpbGwoMCk7XG4gICAgZm9yIChjb25zdCBsIG9mIGxlbmd0aHMpIHtcbiAgICAgIGNvbnN0IGJpbiA9IEhJU1RPR1JBTV9FREdFUy5maW5kSW5kZXgoKGVkZ2UpID0+IGwgPD0gZWRnZSk7XG4gICAgICBoaXN0b2dyYW1bYmluID09PSAtMSA/IEhJU1RPR1JBTV9FREdFUy5sZW5ndGggOiBiaW5dKys7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBzdGVwIC0gdGhpcy5sYXN0U3RlcCk7XG4gICAgY29uc3QgcGVyU3RlcCA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgICAgIFRFTEVNRVRSWV9DT1VOVEVSUy5tYXAoKG5hbWUsIGspID0+IFtuYW1lLCB0aGlzLmxhc3RDb3VudGVycyA/IChjb3VudGVyc1trXSAtIHRoaXMubGFzdENvdW50ZXJzW2tdKSAvIHN0ZXBzIDogMF0pXG4gICAgKSBhcyBDb3VudGVycztcbiAgICB0aGlzLmxhc3RDb3VudGVycyA9IGNvdW50ZXJzO1xuICAgIHRoaXMubGFzdFN0ZXAgPSBzdGVwO1xuXG4gICAgY29uc3QgcXVhbnRpbGUgPSAocTogbnVtYmVyKSA9PiAobGVuZ3Rocy5sZW5ndGggPyBsZW5ndGhzW01hdGgubWluKGxlbmd0aHMubGVuZ3RoIC0gMSwgTWF0aC5mbG9vcihxICogbGVuZ3Rocy5sZW5ndGgpKV0gOiAwKTtcbiAgICByZXR1cm4ge1xuICAgICAgcnVuOiB0aGlzLnJ1bixcbiAgICAgIGZyYW1lLFxuICAgICAgc3RlcCxcbiAgICAgIGFjdGluQ291bnQ6IG4sXG4gICAgICBtb25vbWVycyxcbiAgICAgIGZpbGFtZW50czogbGVuZ3Rocy5sZW5ndGgsXG4gICAgICBicmFuY2hlcyxcbiAgICAgIGluUG9seW1lcixcbiAgICAgIHBvc3RlcmlvclBvbHltZXJCZWFkcyxcbiAgICAgIGluc2lkZVBvbHltZXJCZWFkczogMCxcbiAgICAgIGluc2lkZU1vbm9tZXJCZWFkczogMCxcbiAgICAgIGdBY3Rpbk1vZGU6IHRoaXMud2VsbE1peGVkID8gXCJ3ZWxsLW1peGVkXCIgOiBcInBhcnRpY2xlc1wiLFxuICAgICAgZ0FjdGluQW1vdW50OiBtb25vbWVycyxcbiAgICAgIGdBY3RpbkNvbmNlbnRyYXRpb246IDAsXG4gICAgICBhY3RpbkJhbGFuY2VFcnJvcjogbW9ub21lcnMgKyBpblBvbHltZXIgLSBuLFxuICAgICAgY3Jvc3NpbmdGaWxhbWVudEJvbmRzOiAwLFxuICAgICAgbWVhblBvbHltZXJBZ2U6IG4gPiBtb25vbWVycyA/IGFnZVN1bSAvIChuIC0gbW9ub21lcnMpIDogMCxcbiAgICAgIG1heFBvbHltZXJBZ2U6IG1heEFnZSxcbiAgICAgIG1lYW5MZW5ndGg6IGxlbmd0aHMubGVuZ3RoID8gaW5Qb2x5bWVyIC8gbGVuZ3Rocy5sZW5ndGggOiAwLFxuICAgICAgbWVkaWFuTGVuZ3RoOiBxdWFudGlsZSgwLjUpLFxuICAgICAgcDkwTGVuZ3RoOiBxdWFudGlsZSgwLjkpLFxuICAgICAgbWF4TGVuZ3RoOiBsZW5ndGhzLmxlbmd0aCA/IGxlbmd0aHNbbGVuZ3Rocy5sZW5ndGggLSAxXSA6IDAsXG4gICAgICBoaXN0b2dyYW0sXG4gICAgICBtZWRpYW5Cb25kTGVuZ3RoOiBib25kTGVuZ3Rocy5sZW5ndGggPyBib25kTGVuZ3Rocy5zb3J0KChhLCBiKSA9PiBhIC0gYilbYm9uZExlbmd0aHMubGVuZ3RoID4+IDFdIC8gcmVzdExlbmd0aCA6IDAsXG4gICAgICBtZWRpYW5CZW5kQW5nbGU6IGJlbmRBbmdsZXMubGVuZ3RoID8gYmVuZEFuZ2xlcy5zb3J0KChhLCBiKSA9PiBhIC0gYilbYmVuZEFuZ2xlcy5sZW5ndGggPj4gMV0gOiAwLFxuICAgICAgYnJva2VuTGlua3MsXG4gICAgICBjeWNsZXMsXG4gICAgICBwZXJTdGVwLFxuICAgICAgY2VsbCxcbiAgICB9O1xuICB9XG59XG4iLCJpbXBvcnQgeyBURUxFTUVUUllfQ09VTlRFUlMsIHR5cGUgQWN0aW5TdGF0cyB9IGZyb20gXCIuL3RlbGVtZXRyeS1hbmFseXNpc1wiO1xuZXhwb3J0IHsgVEVMRU1FVFJZX0NPVU5URVJTLCB0eXBlIEFjdGluU3RhdHMsIHR5cGUgQ2VsbFNoYXBlIH0gZnJvbSBcIi4vdGVsZW1ldHJ5LWFuYWx5c2lzXCI7XG5cbi8vIE9uZSBpbi1mbGlnaHQgcmVhZGJhY2svd29ya2VyIGpvYi4gRXZlcnkgZm9yY2VkIGFzc2F5IGNoZWNrcG9pbnQgd2FpdHMgZm9yIGFcbi8vIGZyZXNoIGZ1bGwgYW5hbHlzaXM7IGludGVyYWN0aXZlIHJlcXVlc3RzIGNvYWxlc2NlIHdoaWxlIHRoZSB3b3JrZXIgaXMgYnVzeS5cbmV4cG9ydCBjbGFzcyBBY3RpblRlbGVtZXRyeSB7XG4gIHJlYWRvbmx5IGNvdW50ZXJCdWZmZXI6IEdQVUJ1ZmZlcjtcbiAgcHJpdmF0ZSBhY3RpblN0YWdpbmc6IEdQVUJ1ZmZlcjtcbiAgcHJpdmF0ZSBjb3VudGVyU3RhZ2luZzogR1BVQnVmZmVyO1xuICBwcml2YXRlIG1lbWJyYW5lU3RhZ2luZzogR1BVQnVmZmVyO1xuICBwcml2YXRlIHBlbmRpbmc6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3b3JrZXIgPSBuZXcgV29ya2VyKG5ldyBVUkwoXCIuL3RlbGVtZXRyeS53b3JrZXIudHNcIiwgaW1wb3J0Lm1ldGEudXJsKSwgeyB0eXBlOiBcIm1vZHVsZVwiIH0pO1xuICBwcml2YXRlIGpvYjogeyBpZDogbnVtYmVyOyByZXNvbHZlOiAodmFsdWU6IHsgc3RhdHM6IEFjdGluU3RhdHM7IGFuYWx5c2lzTXM6IG51bWJlciB9KSA9PiB2b2lkOyByZWplY3Q6IChlcnJvcjogRXJyb3IpID0+IHZvaWQgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdvcmtlckZhaWx1cmU6IEVycm9yIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbmV4dElkID0gMDtcbiAgcHJpdmF0ZSBkaXNwbGF5OiBIVE1MUHJlRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwb3N0VG9TZXJ2ZXIgPSBuZXcgVVJMU2VhcmNoUGFyYW1zKGxvY2F0aW9uLnNlYXJjaCkuZ2V0KFwidGVsZW1ldHJ5XCIpID09PSBcIjFcIjtcbiAgcmVhZG9ubHkgaGlzdG9yeTogQWN0aW5TdGF0c1tdID0gW107XG4gIG9uU2FtcGxlPzogKHN0YXRzOiBBY3RpblN0YXRzKSA9PiB2b2lkO1xuICByZWFkb25seSB0aW1pbmdzID0geyByZWFkYmFja01zOiAwLCBhbmFseXNpc01zOiAwLCB3b3JrZXJSb3VuZFRyaXBNczogMCwgdG90YWxNczogMCwgY29hbGVzY2VkQXV0b21hdGljU2FtcGxlczogMCB9O1xuICBjb25zdHJ1Y3RvcihcbiAgICBwcml2YXRlIGRldmljZTogR1BVRGV2aWNlLFxuICAgIHByaXZhdGUgYWN0aW5CdWZmZXI6IEdQVUJ1ZmZlcixcbiAgICBhY3RpbkNvdW50OiBudW1iZXIsXG4gICAgcHJpdmF0ZSBtZW1icmFuZUJ1ZmZlcjogR1BVQnVmZmVyLFxuICAgIG1lbWJyYW5lQ291bnQ6IG51bWJlcixcbiAgICBtZW1icmFuZVJlc3RMZW5ndGg6IG51bWJlcixcbiAgICBwcml2YXRlIHJ1bjogc3RyaW5nLFxuICAgIHByaXZhdGUgaW50ZXJ2YWxGcmFtZXMgPSAzMCxcbiAgICBwcml2YXRlIHdlbGxNaXhlZCA9IGZhbHNlXG4gICkge1xuICAgIHRoaXMuY291bnRlckJ1ZmZlciA9IGRldmljZS5jcmVhdGVCdWZmZXIoe1xuICAgICAgbGFiZWw6IFwiVGVsZW1ldHJ5IGNvdW50ZXJzXCIsXG4gICAgICBzaXplOiA0ICogVEVMRU1FVFJZX0NPVU5URVJTLmxlbmd0aCxcbiAgICAgIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5TVE9SQUdFIHwgR1BVQnVmZmVyVXNhZ2UuQ09QWV9TUkMgfCBHUFVCdWZmZXJVc2FnZS5DT1BZX0RTVCxcbiAgICB9KTtcbiAgICBjb25zdCBzdGFnaW5nID0gKHNpemU6IG51bWJlcikgPT4gZGV2aWNlLmNyZWF0ZUJ1ZmZlcih7IHNpemUsIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5DT1BZX0RTVCB8IEdQVUJ1ZmZlclVzYWdlLk1BUF9SRUFEIH0pO1xuICAgIHRoaXMuYWN0aW5TdGFnaW5nID0gc3RhZ2luZyhhY3RpbkJ1ZmZlci5zaXplKTtcbiAgICB0aGlzLmNvdW50ZXJTdGFnaW5nID0gc3RhZ2luZyh0aGlzLmNvdW50ZXJCdWZmZXIuc2l6ZSk7XG4gICAgdGhpcy5tZW1icmFuZVN0YWdpbmcgPSBzdGFnaW5nKG1lbWJyYW5lQnVmZmVyLnNpemUpO1xuICAgIHRoaXMud29ya2VyLm9ubWVzc2FnZSA9ICh7IGRhdGEgfSkgPT4ge1xuICAgICAgY29uc3Qgam9iID0gdGhpcy5qb2I7XG4gICAgICBpZiAoIWpvYiB8fCBqb2IuaWQgIT09IGRhdGEuaWQpIHJldHVybjtcbiAgICAgIHRoaXMuam9iID0gbnVsbDtcbiAgICAgIGlmIChkYXRhLmVycm9yKSBqb2IucmVqZWN0KG5ldyBFcnJvcihkYXRhLmVycm9yKSk7XG4gICAgICBlbHNlIGpvYi5yZXNvbHZlKGRhdGEpO1xuICAgIH07XG4gICAgdGhpcy53b3JrZXIub25lcnJvciA9IChldmVudCkgPT4ge1xuICAgICAgdGhpcy53b3JrZXJGYWlsdXJlID0gbmV3IEVycm9yKGBEaWFnbm9zdGljIHdvcmtlcjogJHtldmVudC5tZXNzYWdlfWApO1xuICAgICAgdGhpcy5qb2I/LnJlamVjdCh0aGlzLndvcmtlckZhaWx1cmUpO1xuICAgICAgdGhpcy5qb2IgPSBudWxsO1xuICAgIH07XG4gICAgdGhpcy53b3JrZXIucG9zdE1lc3NhZ2UoeyB0eXBlOiBcImluaXRcIiwgY29uZmlnOiBbYWN0aW5Db3VudCwgbWVtYnJhbmVDb3VudCwgbWVtYnJhbmVSZXN0TGVuZ3RoLCBydW4sIHdlbGxNaXhlZF0gfSk7XG4gICAgY29uc3QgZGV0YWlscyA9IE9iamVjdC5hc3NpZ24oZG9jdW1lbnQuY3JlYXRlRWxlbWVudChcImRldGFpbHNcIiksIHsgaWQ6IFwiZGlhZ25vc3RpY3NcIiB9KTtcbiAgICBPYmplY3QuYXNzaWduKGRldGFpbHMuc3R5bGUsIHtcbiAgICAgIHBvc2l0aW9uOiBcImZpeGVkXCIsXG4gICAgICBsZWZ0OiBcIjEwcHhcIixcbiAgICAgIGJvdHRvbTogXCIxMHB4XCIsXG4gICAgICBwYWRkaW5nOiBcIjZweFwiLFxuICAgICAgY29sb3I6IFwid2hpdGVcIixcbiAgICAgIGZvbnQ6IFwiMTFweCBtb25vc3BhY2VcIixcbiAgICAgIGJhY2tncm91bmQ6IFwicmdiYSgwLDAsMCwuOClcIixcbiAgICAgIHpJbmRleDogXCIxMDAwXCIsXG4gICAgICBtYXhXaWR0aDogXCJjYWxjKDEwMHZ3IC0gMzJweClcIixcbiAgICB9KTtcbiAgICB0aGlzLnN1bW1hcnkgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KFwic3VtbWFyeVwiKTtcbiAgICB0aGlzLnN1bW1hcnkudGV4dENvbnRlbnQgPSBcIkZ1bGwgbnVtZXJpY2FsIGRpYWdub3N0aWNzIMK3IHdvcmtlclwiO1xuICAgIHRoaXMuZGlzcGxheSA9IE9iamVjdC5hc3NpZ24oZG9jdW1lbnQuY3JlYXRlRWxlbWVudChcInByZVwiKSwgeyBpZDogXCJhY3RpblRlbGVtZXRyeVwiIH0pO1xuICAgIE9iamVjdC5hc3NpZ24odGhpcy5kaXNwbGF5LnN0eWxlLCB7IG1heEhlaWdodDogXCIyMjBweFwiLCBvdmVyZmxvdzogXCJhdXRvXCIsIG1hcmdpbjogXCI2cHggMCAwXCIgfSk7XG4gICAgZGV0YWlscy5hcHBlbmQodGhpcy5zdW1tYXJ5LCB0aGlzLmRpc3BsYXkpO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kKGRldGFpbHMpO1xuICAgICh3aW5kb3cgYXMgYW55KS5hY3RpblRlbGVtZXRyeSA9IHRoaXM7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXCJwYWdlaGlkZVwiLCAoZXZlbnQpID0+IHtcbiAgICAgIGlmICghZXZlbnQucGVyc2lzdGVkKSB0aGlzLndvcmtlci50ZXJtaW5hdGUoKTtcbiAgICB9KTtcbiAgfVxuICByZXNldCgpIHtcbiAgICB0aGlzLmRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcih0aGlzLmNvdW50ZXJCdWZmZXIsIDAsIG5ldyBVaW50MzJBcnJheShURUxFTUVUUllfQ09VTlRFUlMubGVuZ3RoKSk7XG4gICAgdGhpcy53b3JrZXIucG9zdE1lc3NhZ2UoeyB0eXBlOiBcInJlc2V0XCIgfSk7XG4gICAgdGhpcy5oaXN0b3J5Lmxlbmd0aCA9IDA7XG4gIH1cbiAgYXN5bmMgdXBkYXRlKGZyYW1lOiBudW1iZXIsIHN0ZXA6IG51bWJlciwgcmVzdDogbnVtYmVyLCBmb3JjZSA9IGZhbHNlLCB2ZXJpZmljYXRpb24gPSBmYWxzZSkge1xuICAgIGlmICghZm9yY2UgJiYgZnJhbWUgJSB0aGlzLmludGVydmFsRnJhbWVzICE9PSAwKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGVuZGluZykge1xuICAgICAgaWYgKCFmb3JjZSkge1xuICAgICAgICB0aGlzLnRpbWluZ3MuY29hbGVzY2VkQXV0b21hdGljU2FtcGxlcysrO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBhd2FpdCB0aGlzLnBlbmRpbmc7IC8vIG5ldmVyIHJldHVybiBhbiBvbGQgc25hcHNob3QgZm9yIGFuIGV4YWN0LXN0ZXAgYXNzYXlcbiAgICB9XG4gICAgaWYgKHRoaXMud29ya2VyRmFpbHVyZSkgdGhyb3cgdGhpcy53b3JrZXJGYWlsdXJlO1xuICAgIGNvbnN0IHByb21pc2UgPSB0aGlzLmNhcHR1cmUoZnJhbWUsIHN0ZXAsIHJlc3QsIHZlcmlmaWNhdGlvbik7XG4gICAgdGhpcy5wZW5kaW5nID0gcHJvbWlzZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgcHJvbWlzZTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgaWYgKHRoaXMucGVuZGluZyA9PT0gcHJvbWlzZSkgdGhpcy5wZW5kaW5nID0gbnVsbDtcbiAgICB9XG4gIH1cbiAgcHJpdmF0ZSBhc3luYyBjYXB0dXJlKGZyYW1lOiBudW1iZXIsIHN0ZXA6IG51bWJlciwgcmVzdDogbnVtYmVyLCB2ZXJpZmljYXRpb24gPSBmYWxzZSkge1xuICAgIGNvbnN0IHN0YXJ0ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgZW5jb2RlciA9IHRoaXMuZGV2aWNlLmNyZWF0ZUNvbW1hbmRFbmNvZGVyKCk7XG4gICAgZW5jb2Rlci5jb3B5QnVmZmVyVG9CdWZmZXIodGhpcy5hY3RpbkJ1ZmZlciwgMCwgdGhpcy5hY3RpblN0YWdpbmcsIDAsIHRoaXMuYWN0aW5TdGFnaW5nLnNpemUpO1xuICAgIGVuY29kZXIuY29weUJ1ZmZlclRvQnVmZmVyKHRoaXMuY291bnRlckJ1ZmZlciwgMCwgdGhpcy5jb3VudGVyU3RhZ2luZywgMCwgdGhpcy5jb3VudGVyU3RhZ2luZy5zaXplKTtcbiAgICBlbmNvZGVyLmNvcHlCdWZmZXJUb0J1ZmZlcih0aGlzLm1lbWJyYW5lQnVmZmVyLCAwLCB0aGlzLm1lbWJyYW5lU3RhZ2luZywgMCwgdGhpcy5tZW1icmFuZVN0YWdpbmcuc2l6ZSk7XG4gICAgdGhpcy5kZXZpY2UucXVldWUuc3VibWl0KFtlbmNvZGVyLmZpbmlzaCgpXSk7XG4gICAgY29uc3Qgc3RhZ2VzID0gW3RoaXMuYWN0aW5TdGFnaW5nLCB0aGlzLm1lbWJyYW5lU3RhZ2luZywgdGhpcy5jb3VudGVyU3RhZ2luZ107XG4gICAgbGV0IGNvcGllczogQXJyYXlCdWZmZXJbXTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbWFwcGVkID0gYXdhaXQgUHJvbWlzZS5hbGxTZXR0bGVkKHN0YWdlcy5tYXAoKGJ1ZmZlcikgPT4gYnVmZmVyLm1hcEFzeW5jKEdQVU1hcE1vZGUuUkVBRCkpKTtcbiAgICAgIGNvbnN0IGZhaWxlZCA9IG1hcHBlZC5maW5kKChyZXN1bHQpID0+IHJlc3VsdC5zdGF0dXMgPT09IFwicmVqZWN0ZWRcIik7XG4gICAgICBpZiAoZmFpbGVkPy5zdGF0dXMgPT09IFwicmVqZWN0ZWRcIikgdGhyb3cgZmFpbGVkLnJlYXNvbjtcbiAgICAgIGNvcGllcyA9IHN0YWdlcy5tYXAoKGJ1ZmZlcikgPT4gYnVmZmVyLmdldE1hcHBlZFJhbmdlKCkuc2xpY2UoMCkpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBmb3IgKGNvbnN0IGJ1ZmZlciBvZiBzdGFnZXMpIGlmIChidWZmZXIubWFwU3RhdGUgPT09IFwibWFwcGVkXCIpIGJ1ZmZlci51bm1hcCgpO1xuICAgIH1cbiAgICB0aGlzLnRpbWluZ3MucmVhZGJhY2tNcyA9IHBlcmZvcm1hbmNlLm5vdygpIC0gc3RhcnQ7XG4gICAgY29uc3Qgd29ya2VyU3RhcnQgPSBwZXJmb3JtYW5jZS5ub3coKSxcbiAgICAgIGlkID0gKyt0aGlzLm5leHRJZDtcbiAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBuZXcgUHJvbWlzZTx7IHN0YXRzOiBBY3RpblN0YXRzOyBhbmFseXNpc01zOiBudW1iZXIgfT4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgICAgdGhpcy5qb2IgPSB7IGlkLCByZXNvbHZlLCByZWplY3QgfTtcbiAgICAgIHRoaXMud29ya2VyLnBvc3RNZXNzYWdlKHsgdHlwZTogXCJhbmFseXplXCIsIGlkLCBhY3RpbjogY29waWVzWzBdLCBtZW1icmFuZTogY29waWVzWzFdLCBjb3VudGVyczogY29waWVzWzJdLCBmcmFtZSwgc3RlcCwgcmVzdCwgdmVyaWZpY2F0aW9uIH0sIGNvcGllcyk7XG4gICAgfSk7XG4gICAgdGhpcy50aW1pbmdzLndvcmtlclJvdW5kVHJpcE1zID0gcGVyZm9ybWFuY2Uubm93KCkgLSB3b3JrZXJTdGFydDtcbiAgICB0aGlzLnRpbWluZ3MuYW5hbHlzaXNNcyA9IHJlc3VsdC5hbmFseXNpc01zO1xuICAgIHRoaXMudGltaW5ncy50b3RhbE1zID0gcGVyZm9ybWFuY2Uubm93KCkgLSBzdGFydDtcbiAgICBjb25zdCBzID0gcmVzdWx0LnN0YXRzO1xuICAgIHRoaXMuaGlzdG9yeS5wdXNoKHMpO1xuICAgIGlmICh0aGlzLmhpc3RvcnkubGVuZ3RoID4gMTAyNCkgdGhpcy5oaXN0b3J5LnNoaWZ0KCk7XG4gICAgdGhpcy5zaG93KHMpO1xuICAgIHRoaXMub25TYW1wbGU/LihzKTtcbiAgICBpZiAodGhpcy5wb3N0VG9TZXJ2ZXIpXG4gICAgICBmZXRjaChcIi9fX3RlbGVtZXRyeVwiLCB7IG1ldGhvZDogXCJQT1NUXCIsIGhlYWRlcnM6IHsgXCJDb250ZW50LVR5cGVcIjogXCJhcHBsaWNhdGlvbi9qc29uXCIgfSwgYm9keTogSlNPTi5zdHJpbmdpZnkocykgfSkudGhlbihcbiAgICAgICAgKHIpID0+ICh0aGlzLnBvc3RUb1NlcnZlciA9IHIub2spLFxuICAgICAgICAoKSA9PiAodGhpcy5wb3N0VG9TZXJ2ZXIgPSBmYWxzZSlcbiAgICAgICk7XG4gIH1cbiAgcHJpdmF0ZSBzaG93KHM6IEFjdGluU3RhdHMpIHtcbiAgICBjb25zdCBjID0gcy5jZWxsLFxuICAgICAgciA9IHMucGVyU3RlcDtcbiAgICB0aGlzLnN1bW1hcnkudGV4dENvbnRlbnQgPSBgQ2hlY2tlZCBzdGVwICR7cy5zdGVwfSDCtyBtYXNzIGVycm9yICR7cy5hY3RpbkJhbGFuY2VFcnJvcn0gwrcgRiBpbnNpZGUgJHtzLmluc2lkZVBvbHltZXJCZWFkc30vJHtzLmluUG9seW1lcn0gwrcgYXJlYSAke2MuYXJlYS50b0ZpeGVkKDQpfSDCtyB3b3JrZXIgJHt0aGlzLnRpbWluZ3MuYW5hbHlzaXNNcy50b0ZpeGVkKDApfSBtc2A7XG4gICAgdGhpcy5kaXNwbGF5LnRleHRDb250ZW50ID0gW1xuICAgICAgYGZpbGFtZW50cyAke3MuZmlsYW1lbnRzfSAoYnJhbmNoZXMgJHtzLmJyYW5jaGVzfSkgwrcgcG9seW1lciAkeygoMTAwICogcy5pblBvbHltZXIpIC8gcy5hY3RpbkNvdW50KS50b0ZpeGVkKDEpfSVgLFxuICAgICAgYGxlbmd0aCBtZWFuICR7cy5tZWFuTGVuZ3RoLnRvRml4ZWQoMSl9IG1lZGlhbiAke3MubWVkaWFuTGVuZ3RofSBwOTAgJHtzLnA5MExlbmd0aH0gbWF4ICR7cy5tYXhMZW5ndGh9YCxcbiAgICAgIGBwb2x5bWVyIGFnZSBtZWFuICR7cy5tZWFuUG9seW1lckFnZS50b0ZpeGVkKDApfSBtYXggJHtzLm1heFBvbHltZXJBZ2UudG9GaXhlZCgwKX0gZml4ZWQgc3RlcHNgLFxuICAgICAgYGhpc3QgWzJ8My00fDUtOHw5LTE2fDE3LTMyfDMzLTY0fDY1K10gJHtzLmhpc3RvZ3JhbS5qb2luKFwiIFwiKX1gLFxuICAgICAgYGJvbmQvcmVzdCAke3MubWVkaWFuQm9uZExlbmd0aC50b0ZpeGVkKDIpfSDCtyBiZW5kICR7cy5tZWRpYW5CZW5kQW5nbGUudG9GaXhlZCgxKX3CsCDCtyBicm9rZW4gJHtzLmJyb2tlbkxpbmtzfSDCtyBjeWNsZXMgJHtzLmN5Y2xlc31gLFxuICAgICAgYGV2ZW50cy9zdGVwICR7T2JqZWN0LmVudHJpZXMocilcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBgJHtrfToke3YudG9GaXhlZCgzKX1gKVxuICAgICAgICAuam9pbihcIiBcIil9YCxcbiAgICAgIGB4IGJvdW5kcyAke2MubGVmdC50b0ZpeGVkKDEpfeKAkyR7Yy5yaWdodC50b0ZpeGVkKDEpfSDCtyBtYXRlcmlhbCBtYXJrZXJzICR7Yy5yZWFyWC50b0ZpeGVkKDEpfS8ke2MuZnJvbnRYLnRvRml4ZWQoMSl9IMK3IGNlbnRyb2lkICR7Yy5jZW50cm9pZFgudG9GaXhlZCgxKX0sJHtjLmNlbnRyb2lkWS50b0ZpeGVkKDEpfWAsXG4gICAgICBgbGVuZ3RoICR7Yy5sZW5ndGgudG9GaXhlZCgxKX0gwrcgYXJlYSAke2MuYXJlYS50b0ZpeGVkKDYpfSDCtyBzcGFjaW5nIGZyb250L3JlYXIgJHtjLmZyb250U3BhY2luZy50b0ZpeGVkKDIpfS8ke2MucmVhclNwYWNpbmcudG9GaXhlZCgyKX1gLFxuICAgICAgdGhpcy53ZWxsTWl4ZWRcbiAgICAgICAgPyBgRyBwb29sICR7cy5nQWN0aW5BbW91bnR9ICgke3MuZ0FjdGluQ29uY2VudHJhdGlvbi50b0ZpeGVkKDMpfS9weMKyKSDCtyBjcm9zc2luZyBib25kcyAke3MuY3Jvc3NpbmdGaWxhbWVudEJvbmRzfWBcbiAgICAgICAgOiBgaW5zaWRlOiAke3MuaW5zaWRlUG9seW1lckJlYWRzfSBGICsgJHtzLmluc2lkZU1vbm9tZXJCZWFkc30gRyBiZWFkc2AsXG4gICAgICBgbGVnYWN5IG1hcmtlci14IGhhbGYgcG9seW1lciAke3MucG9zdGVyaW9yUG9seW1lckJlYWRzfSDCtyByZWFkYmFjayAke3RoaXMudGltaW5ncy5yZWFkYmFja01zLnRvRml4ZWQoMSl9IG1zIMK3IHdvcmtlciByb3VuZCB0cmlwICR7dGhpcy50aW1pbmdzLndvcmtlclJvdW5kVHJpcE1zLnRvRml4ZWQoMSl9IG1zYCxcbiAgICBdLmpvaW4oXCJcXG5cIik7XG4gIH1cbiAgc25hcHNob3QoZnJhbWU6IG51bWJlciwgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIGNvbnN0IGV2ZXJ5ID0gTnVtYmVyKG5ldyBVUkxTZWFyY2hQYXJhbXMobG9jYXRpb24uc2VhcmNoKS5nZXQoXCJzbmFwc2hvdEV2ZXJ5XCIpKTtcbiAgICBpZiAoIWV2ZXJ5IHx8IGZyYW1lICUgZXZlcnkgIT09IDApIHJldHVybjtcbiAgICBjYW52YXMudG9CbG9iKChibG9iKSA9PiBibG9iICYmIGZldGNoKGAvX19zbmFwc2hvdD9uYW1lPSR7ZW5jb2RlVVJJQ29tcG9uZW50KGAke3RoaXMucnVufS0ke2ZyYW1lfWApfWAsIHsgbWV0aG9kOiBcIlBPU1RcIiwgYm9keTogYmxvYiB9KSk7XG4gIH1cbn1cbiIsIlxuZnVuY3Rpb24gdGhyb3dEZXRlY3Rpb25FcnJvcihlcnJvcjogc3RyaW5nKTogbmV2ZXIge1xuICBjb25zdCBub3RpY2UgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihcIi53ZWJncHUtbm90LXN1cHBvcnRlZFwiKTtcbiAgaWYgKG5vdGljZSkgbm90aWNlLnN0eWxlLnZpc2liaWxpdHkgPSBcInZpc2libGVcIjtcbiAgdGhyb3cgbmV3IEVycm9yKFwiQ291bGQgbm90IGluaXRpYWxpemUgV2ViR1BVOiBcIiArIGVycm9yKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHJlcXVlc3REZXZpY2UoXG4gIG9wdGlvbnM6IEdQVVJlcXVlc3RBZGFwdGVyT3B0aW9ucyA9IHtcbiAgICBwb3dlclByZWZlcmVuY2U6IFwiaGlnaC1wZXJmb3JtYW5jZVwiLFxuICB9LFxuICByZXF1aXJlZEZlYXR1cmVzOiBHUFVGZWF0dXJlTmFtZVtdID0gW10sXG4gIHJlcXVpcmVkTGltaXRzOiBSZWNvcmQ8c3RyaW5nLCB1bmRlZmluZWQgfCBudW1iZXI+ID0ge1xuICAgIG1heFN0b3JhZ2VUZXh0dXJlc1BlclNoYWRlclN0YWdlOiA4LFxuICB9XG4pOiBQcm9taXNlPEdQVURldmljZT4ge1xuICBpZiAoIW5hdmlnYXRvci5ncHUpIHRocm93RGV0ZWN0aW9uRXJyb3IoXCJXZWJHUFUgTk9UIFN1cHBvcnRlZFwiKTtcblxuICBjb25zdCBhZGFwdGVyID0gYXdhaXQgbmF2aWdhdG9yLmdwdS5yZXF1ZXN0QWRhcHRlcihvcHRpb25zKTtcbiAgaWYgKCFhZGFwdGVyKSB0aHJvd0RldGVjdGlvbkVycm9yKFwiTm8gR1BVIGFkYXB0ZXIgZm91bmRcIik7XG5cbiAgY29uc3QgY2FuVGltZXN0YW1wID0gYWRhcHRlci5mZWF0dXJlcy5oYXMoXCJ0aW1lc3RhbXAtcXVlcnlcIik7XG4gIGNvbnN0IGZlYXR1cmVzID0gWy4uLnJlcXVpcmVkRmVhdHVyZXNdO1xuXG4gIGlmIChjYW5UaW1lc3RhbXApIHtcbiAgICBmZWF0dXJlcy5wdXNoKFwidGltZXN0YW1wLXF1ZXJ5XCIpO1xuICB9XG5cbiAgLy8gSW5zdGVhZCBvZiBwYXNzaW5nIGEgcmVjb3JkIHRoYXQgbWlnaHQgaGF2ZSB1bmRlZmluZWQgdmFsdWVzLCBmaWx0ZXIgdGhlbSBvdXQ6XG4gIGNvbnN0IGxpbWl0cyA9IE9iamVjdC5mcm9tRW50cmllcyhPYmplY3QuZW50cmllcyhyZXF1aXJlZExpbWl0cykuZmlsdGVyKChba2V5LCB2YWx1ZV0pID0+IHZhbHVlICE9PSB1bmRlZmluZWQpKSBhcyBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+O1xuXG4gIC8vIFRoZW4gdXNlIHRoZSBmaWx0ZXJlZCBsaW1pdHMgb2JqZWN0OlxuICByZXR1cm4gYWRhcHRlci5yZXF1ZXN0RGV2aWNlKHtcbiAgICByZXF1aXJlZEZlYXR1cmVzOiBmZWF0dXJlcyxcbiAgICByZXF1aXJlZExpbWl0czogbGltaXRzLFxuICAgIC4uLihjYW5UaW1lc3RhbXAgPyBbXCJ0aW1lc3RhbXAtcXVlcnlcIl0gOiBbXSksXG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29uZmlndXJlQ2FudmFzKFxuICBkZXZpY2U6IEdQVURldmljZSxcbiAgaWQ6IHN0cmluZyxcbiAgc2l6ZSA9IHsgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLCBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB9XG4pOiB7XG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIGNvbnRleHQ6IEdQVUNhbnZhc0NvbnRleHQ7XG4gIGZvcm1hdDogR1BVVGV4dHVyZUZvcm1hdDtcbiAgc2l6ZTogeyB3aWR0aDogbnVtYmVyOyBoZWlnaHQ6IG51bWJlciB9O1xufSB7XG4gIGNvbnN0IGNhbnZhcyA9IE9iamVjdC5hc3NpZ24oZG9jdW1lbnQuY3JlYXRlRWxlbWVudChcImNhbnZhc1wiKSwgc2l6ZSk7XG4gIGNhbnZhcy5pZCA9IGlkO1xuICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGNhbnZhcyk7XG5cbiAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KFwid2ViZ3B1XCIpO1xuICBpZiAoIWNvbnRleHQpIHRocm93RGV0ZWN0aW9uRXJyb3IoXCJDYW52YXMgZG9lcyBub3Qgc3VwcG9ydCBXZWJHUFVcIik7XG5cbiAgY29uc3QgZm9ybWF0ID0gbmF2aWdhdG9yLmdwdS5nZXRQcmVmZXJyZWRDYW52YXNGb3JtYXQoKTtcbiAgY29udGV4dC5jb25maWd1cmUoe1xuICAgIGRldmljZTogZGV2aWNlLFxuICAgIGZvcm1hdDogZm9ybWF0LFxuICAgIHVzYWdlOiBHUFVUZXh0dXJlVXNhZ2UuUkVOREVSX0FUVEFDSE1FTlQsXG4gICAgYWxwaGFNb2RlOiBcInByZW11bHRpcGxpZWRcIixcbiAgfSk7XG5cbiAgcmV0dXJuIHsgY2FudmFzOiBjYW52YXMsIGNvbnRleHQ6IGNvbnRleHQsIGZvcm1hdDogZm9ybWF0LCBzaXplOiBzaXplIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBjcmVhdGVTaGFkZXIoZGV2aWNlOiBHUFVEZXZpY2UsIGNvZGU6IHN0cmluZywgaW5jbHVkZXM/OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+KTogUHJvbWlzZTxHUFVTaGFkZXJNb2R1bGU+IHtcbiAgLy8gUHJvY2VzcyB0aGUgY29kZSB3aXRoIGltcG9ydHNcbiAgY29uc3QgcHJvY2Vzc2VkQ29kZSA9IHByZXBlbmRJbmNsdWRlcyhjb2RlLCBpbmNsdWRlcyk7XG5cbiAgY29uc3QgbW9kdWxlID0gZGV2aWNlLmNyZWF0ZVNoYWRlck1vZHVsZSh7IGNvZGU6IHByb2Nlc3NlZENvZGUgfSk7XG4gIGNvbnN0IGluZm8gPSBhd2FpdCBtb2R1bGUuZ2V0Q29tcGlsYXRpb25JbmZvKCk7XG4gIGlmIChpbmZvLm1lc3NhZ2VzLmxlbmd0aCA+IDApIHtcbiAgICBmb3IgKGxldCBtZXNzYWdlIG9mIGluZm8ubWVzc2FnZXMpIHtcbiAgICAgIGNvbnNvbGUud2FybihgJHttZXNzYWdlLm1lc3NhZ2V9IFxuICBhdCBsaW5lICR7bWVzc2FnZS5saW5lTnVtfWApO1xuICAgIH1cbiAgICB0aHJvdyBuZXcgRXJyb3IoYENvdWxkIG5vdCBjb21waWxlIHNoYWRlcjogJHtpbmZvLm1lc3NhZ2VzLm1hcCgobSkgPT4gYCR7bS5saW5lTnVtfToke20ubGluZVBvc30gJHttLm1lc3NhZ2V9YCkuam9pbihcIjsgXCIpfWApO1xuICB9XG4gIHJldHVybiBtb2R1bGU7XG59XG5cbi8qKlxuICogUHJvY2VzcyBpbXBvcnQgc3RhdGVtZW50cyBpbiBzaGFkZXIgY29kZSB0byBpbmNsdWRlIHRoZSBjb250ZW50IG9mIHJlZmVyZW5jZWQgbW9kdWxlc1xuICogQHBhcmFtIGNvZGUgLSBUaGUgc2hhZGVyIGNvZGUgY29udGFpbmluZyBpbXBvcnQgc3RhdGVtZW50c1xuICogQHBhcmFtIGluY2x1ZGVzIC0gT3B0aW9uYWwgbWFwcGluZyBvZiBtb2R1bGUgbmFtZXMgdG8gdGhlaXIgY29udGVudFxuICogQHJldHVybnMgVGhlIHByb2Nlc3NlZCBzaGFkZXIgY29kZSB3aXRoIGltcG9ydHMgcmVzb2x2ZWRcbiAqL1xuZnVuY3Rpb24gcHJlcGVuZEluY2x1ZGVzKGNvZGU6IHN0cmluZywgaW5jbHVkZXM/OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+KTogc3RyaW5nIHtcbiAgLy8gRXh0cmFjdCBpbXBvcnQgc3RhdGVtZW50c1xuICBjb25zdCBpbXBvcnRSZWdleCA9IC9eI2ltcG9ydFxccysoW2EtekEtWjAtOV9dKyk6OihbYS16QS1aMC05X10rKS9nbTtcbiAgY29uc3QgaW1wb3J0cyA9IFsuLi5jb2RlLm1hdGNoQWxsKGltcG9ydFJlZ2V4KV07XG5cbiAgLy8gQnVpbGQgYSBtYXAgb2YgaW1wb3J0cyB0byB0aGVpciBjb250ZW50XG4gIGNvbnN0IGluY2x1ZGVzVG9BZGQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcblxuICAvLyBQcm9jZXNzIGVhY2ggaW1wb3J0XG4gIGZvciAoY29uc3QgW2Z1bGxNYXRjaCwgbmFtZXNwYWNlLCBtb2R1bGVOYW1lXSBvZiBpbXBvcnRzKSB7XG4gICAgaWYgKG5hbWVzcGFjZSA9PT0gXCJpbmNsdWRlc1wiICYmIGluY2x1ZGVzICYmIG1vZHVsZU5hbWUgaW4gaW5jbHVkZXMpIHtcbiAgICAgIGluY2x1ZGVzVG9BZGRbZnVsbE1hdGNoXSA9IGluY2x1ZGVzW21vZHVsZU5hbWVdO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zb2xlLndhcm4oYENvdWxkIG5vdCByZXNvbHZlIGltcG9ydDogJHtmdWxsTWF0Y2h9YCk7XG4gICAgfVxuICB9XG5cbiAgLy8gUmVwbGFjZSBpbXBvcnQgc3RhdGVtZW50cyB3aXRoIHRoZWlyIGNvbnRlbnRcbiAgbGV0IHByb2Nlc3NlZENvZGUgPSBjb2RlO1xuICBmb3IgKGNvbnN0IFtpbXBvcnRTdGF0ZW1lbnQsIGNvbnRlbnRdIG9mIE9iamVjdC5lbnRyaWVzKGluY2x1ZGVzVG9BZGQpKSB7XG4gICAgLy8gUmVwbGFjZSB0aGUgaW1wb3J0IHN0YXRlbWVudCB3aXRoIHRoZSBjb250ZW50XG4gICAgcHJvY2Vzc2VkQ29kZSA9IHByb2Nlc3NlZENvZGUucmVwbGFjZShpbXBvcnRTdGF0ZW1lbnQsIGNvbnRlbnQpO1xuICB9XG5cbiAgcmV0dXJuIHByb2Nlc3NlZENvZGU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXR1cEludGVyYWN0aW9ucyhcbiAgZGV2aWNlOiBHUFVEZXZpY2UsXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQgfCBPZmZzY3JlZW5DYW52YXMsXG4gIHRleHR1cmU6IHsgd2lkdGg6IG51bWJlcjsgaGVpZ2h0OiBudW1iZXIgfSxcbiAgc2l6ZTogbnVtYmVyID0gMTBcbik6IHtcbiAgaW50ZXJhY3Rpb25zOiB7XG4gICAgZGF0YTogRmxvYXQzMkFycmF5O1xuICAgIGJ1ZmZlcjogR1BVQnVmZmVyO1xuICB9O1xuICBjb250cm9sczoge1xuICAgIGRhdGE6IEFycmF5QnVmZmVyO1xuICAgIGJ1ZmZlcjogR1BVQnVmZmVyO1xuICB9O1xuICB0eXBlOiBHUFVCdWZmZXJCaW5kaW5nVHlwZTtcbn0ge1xuICBsZXQgdW5pZm9ybUJ1ZmZlckRhdGEgPSBuZXcgRmxvYXQzMkFycmF5KDQpO1xuICBsZXQgY29udHJvbHNCdWZmZXJEYXRhID0gbmV3IEFycmF5QnVmZmVyKDM4NCk7XG5cbiAgdmFyIHNpZ24gPSAxO1xuXG4gIGxldCBwb3NpdGlvbiA9IHsgeDogMCwgeTogMCB9O1xuICBsZXQgdmVsb2NpdHkgPSB7IHg6IDAsIHk6IDAgfTtcblxuICB1bmlmb3JtQnVmZmVyRGF0YS5zZXQoW3Bvc2l0aW9uLngsIHBvc2l0aW9uLnldKTtcbiAgaWYgKGNhbnZhcyBpbnN0YW5jZW9mIEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgLy8gZGlzYWJsZSBjb250ZXh0IG1lbnVcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcihcImNvbnRleHRtZW51XCIsIChldmVudCkgPT4ge1xuICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcblxuICAgIC8vIG1vdmUgZXZlbnRzXG4gICAgW1wibW91c2Vtb3ZlXCIsIFwidG91Y2htb3ZlXCJdLmZvckVhY2goKHR5cGUpID0+IHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgICB0eXBlLFxuICAgICAgICAoZXZlbnQpID0+IHtcbiAgICAgICAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICAgIGxldCBjbGllbnRYID0gMDtcbiAgICAgICAgICBsZXQgY2xpZW50WSA9IDA7XG5cbiAgICAgICAgICBpZiAoZXZlbnQgaW5zdGFuY2VvZiBNb3VzZUV2ZW50KSB7XG4gICAgICAgICAgICBjbGllbnRYID0gZXZlbnQuY2xpZW50WDtcbiAgICAgICAgICAgIGNsaWVudFkgPSBldmVudC5jbGllbnRZO1xuICAgICAgICAgIH0gZWxzZSBpZiAoZXZlbnQgaW5zdGFuY2VvZiBUb3VjaEV2ZW50KSB7XG4gICAgICAgICAgICBpZiAoZXZlbnQudG91Y2hlcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICAgICAgICAgIGNsaWVudFggPSBldmVudC50b3VjaGVzWzBdLmNsaWVudFg7XG4gICAgICAgICAgICBjbGllbnRZID0gZXZlbnQudG91Y2hlc1swXS5jbGllbnRZO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHBvc2l0aW9uLnggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgICAgIHBvc2l0aW9uLnkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG5cbiAgICAgICAgICAvLyBTY2FsZSBmcm9tIENTUyBwaXhlbHMgdG8gdGV4dHVyZSBjb29yZGluYXRlc1xuICAgICAgICAgIGNvbnN0IHggPSBNYXRoLmZsb29yKChwb3NpdGlvbi54IC8gcmVjdC53aWR0aCkgKiB0ZXh0dXJlLndpZHRoKTtcbiAgICAgICAgICBjb25zdCB5ID0gTWF0aC5mbG9vcigocG9zaXRpb24ueSAvIHJlY3QuaGVpZ2h0KSAqIHRleHR1cmUuaGVpZ2h0KTtcblxuICAgICAgICAgIHVuaWZvcm1CdWZmZXJEYXRhLnNldChbeCwgeV0pO1xuICAgICAgICB9LFxuICAgICAgICB7IHBhc3NpdmU6IHRydWUgfVxuICAgICAgKTtcbiAgICB9KTtcblxuICAgIC8vIHpvb20gZXZlbnRzIFRPRE8oQGdzemVwKSBhZGQgcGluY2ggYW5kIHNjcm9sbCBmb3IgdG91Y2ggZGV2aWNlc1xuICAgIFtcIndoZWVsXCJdLmZvckVhY2goKHR5cGUpID0+IHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgICB0eXBlLFxuICAgICAgICAoZXZlbnQpID0+IHtcbiAgICAgICAgICBzd2l0Y2ggKHRydWUpIHtcbiAgICAgICAgICAgIGNhc2UgZXZlbnQgaW5zdGFuY2VvZiBXaGVlbEV2ZW50OlxuICAgICAgICAgICAgICB2ZWxvY2l0eS54ID0gZXZlbnQuZGVsdGFZO1xuICAgICAgICAgICAgICB2ZWxvY2l0eS55ID0gZXZlbnQuZGVsdGFZO1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzaXplICs9IHZlbG9jaXR5Lnk7XG4gICAgICAgICAgdW5pZm9ybUJ1ZmZlckRhdGEuc2V0KFtzaXplXSwgMik7XG4gICAgICAgIH0sXG4gICAgICAgIHsgcGFzc2l2ZTogdHJ1ZSB9XG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgLy8gY2xpY2sgZXZlbnRzIFRPRE8oQGdzemVwKSBpbXBsZW1lbnQgcmlnaHQgY2xpY2sgZXF1aXZhbGVudCBmb3IgdG91Y2ggZGV2aWNlc1xuICAgIFtcIm1vdXNlZG93blwiLCBcInRvdWNoc3RhcnRcIl0uZm9yRWFjaCgodHlwZSkgPT4ge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgICAgIHR5cGUsXG4gICAgICAgIChldmVudCkgPT4ge1xuICAgICAgICAgIHN3aXRjaCAodHJ1ZSkge1xuICAgICAgICAgICAgY2FzZSBldmVudCBpbnN0YW5jZW9mIE1vdXNlRXZlbnQ6XG4gICAgICAgICAgICAgIHNpZ24gPSAxIC0gZXZlbnQuYnV0dG9uO1xuICAgICAgICAgICAgICBicmVhaztcblxuICAgICAgICAgICAgY2FzZSBldmVudCBpbnN0YW5jZW9mIFRvdWNoRXZlbnQ6XG4gICAgICAgICAgICAgIHNpZ24gPSBldmVudC50b3VjaGVzLmxlbmd0aCA+IDEgPyAtMSA6IDE7XG4gICAgICAgICAgfVxuICAgICAgICAgIHVuaWZvcm1CdWZmZXJEYXRhLnNldChbc2lnbiAqIHNpemVdLCAyKTtcbiAgICAgICAgfSxcbiAgICAgICAgeyBwYXNzaXZlOiB0cnVlIH1cbiAgICAgICk7XG4gICAgfSk7XG4gICAgW1wibW91c2V1cFwiLCBcInRvdWNoZW5kXCJdLmZvckVhY2goKHR5cGUpID0+IHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgICB0eXBlLFxuICAgICAgICAoZXZlbnQpID0+IHtcbiAgICAgICAgICB1bmlmb3JtQnVmZmVyRGF0YS5zZXQoW05hTl0sIDIpO1xuICAgICAgICB9LFxuICAgICAgICB7IHBhc3NpdmU6IHRydWUgfVxuICAgICAgKTtcbiAgICB9KTtcbiAgfVxuICBjb25zdCB1bmlmb3JtQnVmZmVyID0gZGV2aWNlLmNyZWF0ZUJ1ZmZlcih7XG4gICAgbGFiZWw6IFwiSW50ZXJhY3Rpb24gQnVmZmVyXCIsXG4gICAgc2l6ZTogdW5pZm9ybUJ1ZmZlckRhdGEuYnl0ZUxlbmd0aCxcbiAgICB1c2FnZTogR1BVQnVmZmVyVXNhZ2UuVU5JRk9STSB8IEdQVUJ1ZmZlclVzYWdlLkNPUFlfRFNULFxuICB9KTtcblxuICBjb25zdCBjb250cm9sc0J1ZmZlciA9IGRldmljZS5jcmVhdGVCdWZmZXIoe1xuICAgIGxhYmVsOiBcIkNvbnRyb2xzIEJ1ZmZlclwiLFxuICAgIHNpemU6IGNvbnRyb2xzQnVmZmVyRGF0YS5ieXRlTGVuZ3RoLFxuICAgIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5VTklGT1JNIHwgR1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1QsXG4gIH0pO1xuXG4gIHJldHVybiB7XG4gICAgaW50ZXJhY3Rpb25zOiB7IGRhdGE6IHVuaWZvcm1CdWZmZXJEYXRhLCBidWZmZXI6IHVuaWZvcm1CdWZmZXIgfSxcbiAgICBjb250cm9sczogeyBkYXRhOiBjb250cm9sc0J1ZmZlckRhdGEsIGJ1ZmZlcjogY29udHJvbHNCdWZmZXIgfSxcbiAgICB0eXBlOiBcInVuaWZvcm1cIixcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldHVwVGV4dHVyZXMoXG4gIGRldmljZTogR1BVRGV2aWNlLFxuICBiaW5kaW5nczogbnVtYmVyW10sXG4gIGRhdGE6IHsgW2tleTogbnVtYmVyXTogbnVtYmVyW11bXVtdIH0sXG4gIHNpemU6IHtcbiAgICBkZXB0aE9yQXJyYXlMYXllcnM/OiB7IFtrZXk6IG51bWJlcl06IG51bWJlciB9O1xuICAgIHdpZHRoOiBudW1iZXI7XG4gICAgaGVpZ2h0OiBudW1iZXI7XG4gIH0sXG4gIGZvcm1hdD86IHsgW2tleTogbnVtYmVyXTogR1BVVGV4dHVyZUZvcm1hdCB9XG4pOiB7XG4gIGNhbnZhczoge1xuICAgIGJ1ZmZlcjogR1BVQnVmZmVyO1xuICAgIGRhdGE6IFVpbnQzMkFycmF5O1xuICAgIHR5cGU6IEdQVUJ1ZmZlckJpbmRpbmdUeXBlO1xuICB9O1xuICB0ZXh0dXJlczogeyBba2V5OiBudW1iZXJdOiBHUFVUZXh0dXJlIH07XG4gIGJpbmRpbmdMYXlvdXQ6IHsgW2tleTogbnVtYmVyXTogR1BVU3RvcmFnZVRleHR1cmVCaW5kaW5nTGF5b3V0IH07XG4gIHNpemU6IHtcbiAgICBkZXB0aE9yQXJyYXlMYXllcnM/OiB7IFtrZXk6IG51bWJlcl06IG51bWJlciB9O1xuICAgIHdpZHRoOiBudW1iZXI7XG4gICAgaGVpZ2h0OiBudW1iZXI7XG4gIH07XG59IHtcbiAgY29uc3QgdGV4dHVyZXM6IHsgW2tleTogbnVtYmVyXTogR1BVVGV4dHVyZSB9ID0ge307XG4gIGNvbnN0IGJpbmRpbmdMYXlvdXQ6IHsgW2tleTogbnVtYmVyXTogR1BVU3RvcmFnZVRleHR1cmVCaW5kaW5nTGF5b3V0IH0gPSB7fTtcbiAgY29uc3QgZGVwdGhPckFycmF5TGF5ZXJzID0gc2l6ZS5kZXB0aE9yQXJyYXlMYXllcnMgfHwge307XG4gIGNvbnN0IERFRkFVTFRfRk9STUFUID0gXCJyMzJmbG9hdFwiO1xuXG4gIGJpbmRpbmdzLmZvckVhY2goKGtleSkgPT4ge1xuICAgIHRleHR1cmVzW2tleV0gPSBkZXZpY2UuY3JlYXRlVGV4dHVyZSh7XG4gICAgICB1c2FnZTogR1BVVGV4dHVyZVVzYWdlLlNUT1JBR0VfQklORElORyB8IEdQVVRleHR1cmVVc2FnZS5DT1BZX0RTVCB8IEdQVVRleHR1cmVVc2FnZS5DT1BZX1NSQyxcbiAgICAgIGZvcm1hdDogZm9ybWF0ICYmIGtleSBpbiBmb3JtYXQgPyBmb3JtYXRba2V5XSA6IERFRkFVTFRfRk9STUFULFxuICAgICAgc2l6ZToge1xuICAgICAgICB3aWR0aDogc2l6ZS53aWR0aCxcbiAgICAgICAgaGVpZ2h0OiBzaXplLmhlaWdodCxcbiAgICAgICAgZGVwdGhPckFycmF5TGF5ZXJzOiBrZXkgaW4gZGVwdGhPckFycmF5TGF5ZXJzID8gZGVwdGhPckFycmF5TGF5ZXJzW2tleV0gOiAxLFxuICAgICAgfSxcbiAgICB9KTtcbiAgfSk7XG5cbiAgT2JqZWN0LmtleXModGV4dHVyZXMpLmZvckVhY2goKGtleSkgPT4ge1xuICAgIGNvbnN0IGxheWVycyA9IGtleSBpbiBkZXB0aE9yQXJyYXlMYXllcnMgPyBkZXB0aE9yQXJyYXlMYXllcnNba2V5XSA6IDE7XG5cbiAgICBiaW5kaW5nTGF5b3V0W2tleV0gPSB7XG4gICAgICBmb3JtYXQ6IGZvcm1hdCAmJiBrZXkgaW4gZm9ybWF0ID8gZm9ybWF0W2tleV0gOiBERUZBVUxUX0ZPUk1BVCxcbiAgICAgIGFjY2VzczogXCJyZWFkLXdyaXRlXCIsXG4gICAgICB2aWV3RGltZW5zaW9uOiBsYXllcnMgPiAxID8gXCIyZC1hcnJheVwiIDogXCIyZFwiLFxuICAgIH07XG5cbiAgICBjb25zdCBhcnJheSA9IGtleSBpbiBkYXRhID8gbmV3IEZsb2F0MzJBcnJheShmbGF0dGVuKGRhdGFba2V5XSkpIDogbmV3IEZsb2F0MzJBcnJheShzaXplLndpZHRoICogc2l6ZS5oZWlnaHQgKiBsYXllcnMpO1xuXG4gICAgY29uc3QgY2hhbm5lbHMgPSBjaGFubmVsQ291bnQoYmluZGluZ0xheW91dFtrZXldLmZvcm1hdCk7XG4gICAgZGV2aWNlLnF1ZXVlLndyaXRlVGV4dHVyZShcbiAgICAgIHsgdGV4dHVyZTogdGV4dHVyZXNba2V5XSB9LFxuICAgICAgLypkYXRhPSovIGFycmF5LFxuICAgICAgLypkYXRhTGF5b3V0PSovIHtcbiAgICAgICAgb2Zmc2V0OiAwLFxuICAgICAgICBieXRlc1BlclJvdzogc2l6ZS53aWR0aCAqIGFycmF5LkJZVEVTX1BFUl9FTEVNRU5UICogY2hhbm5lbHMsXG4gICAgICAgIHJvd3NQZXJJbWFnZTogc2l6ZS5oZWlnaHQsXG4gICAgICB9LFxuICAgICAgLypzaXplPSovIHtcbiAgICAgICAgd2lkdGg6IHNpemUud2lkdGgsXG4gICAgICAgIGhlaWdodDogc2l6ZS5oZWlnaHQsXG4gICAgICAgIGRlcHRoT3JBcnJheUxheWVyczogbGF5ZXJzLFxuICAgICAgfVxuICAgICk7XG4gIH0pO1xuXG4gIGxldCBjYW52YXNEYXRhID0gbmV3IFVpbnQzMkFycmF5KFtzaXplLndpZHRoLCBzaXplLmhlaWdodCwgMCwgMCwgMCwgMF0pO1xuICBjb25zdCBjYW52YXNCdWZmZXIgPSBkZXZpY2UuY3JlYXRlQnVmZmVyKHtcbiAgICBsYWJlbDogXCJDYW52YXMgQnVmZmVyXCIsXG4gICAgc2l6ZTogY2FudmFzRGF0YS5ieXRlTGVuZ3RoLFxuICAgIHVzYWdlOiBHUFVCdWZmZXJVc2FnZS5VTklGT1JNIHwgR1BVQnVmZmVyVXNhZ2UuQ09QWV9EU1QsXG4gIH0pO1xuXG4gIGRldmljZS5xdWV1ZS53cml0ZUJ1ZmZlcihjYW52YXNCdWZmZXIsIC8qb2Zmc2V0PSovIDAsIC8qZGF0YT0qLyBjYW52YXNEYXRhKTtcblxuICByZXR1cm4ge1xuICAgIGNhbnZhczoge1xuICAgICAgYnVmZmVyOiBjYW52YXNCdWZmZXIsXG4gICAgICBkYXRhOiBjYW52YXNEYXRhLFxuICAgICAgdHlwZTogXCJ1bmlmb3JtXCIsXG4gICAgfSxcbiAgICB0ZXh0dXJlczogdGV4dHVyZXMsXG4gICAgYmluZGluZ0xheW91dDogYmluZGluZ0xheW91dCxcbiAgICBzaXplOiBzaXplLFxuICB9O1xufVxuXG5mdW5jdGlvbiBjaGFubmVsQ291bnQoZm9ybWF0OiBHUFVUZXh0dXJlRm9ybWF0KTogbnVtYmVyIHtcbiAgaWYgKGZvcm1hdC5pbmNsdWRlcyhcInJnYmFcIikpIHtcbiAgICByZXR1cm4gNDtcbiAgfSBlbHNlIGlmIChmb3JtYXQuaW5jbHVkZXMoXCJyZ2JcIikpIHtcbiAgICByZXR1cm4gMztcbiAgfSBlbHNlIGlmIChmb3JtYXQuaW5jbHVkZXMoXCJyZ1wiKSkge1xuICAgIHJldHVybiAyO1xuICB9IGVsc2UgaWYgKGZvcm1hdC5pbmNsdWRlcyhcInJcIikpIHtcbiAgICByZXR1cm4gMTtcbiAgfSBlbHNlIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoXCJJbnZhbGlkIGZvcm1hdDogXCIgKyBmb3JtYXQpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGZsYXR0ZW4obmVzdGVkQXJyYXk6IG51bWJlcltdW11bXSk6IG51bWJlcltdIHtcbiAgY29uc3QgZmxhdHRlbmVkOiBudW1iZXJbXSA9IFtdO1xuICBmb3IgKGxldCBrID0gMDsgayA8IG5lc3RlZEFycmF5WzBdWzBdLmxlbmd0aDsgaysrKSB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuZXN0ZWRBcnJheS5sZW5ndGg7IGkrKykge1xuICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCBuZXN0ZWRBcnJheVswXS5sZW5ndGg7IGorKykge1xuICAgICAgICBmbGF0dGVuZWQucHVzaChuZXN0ZWRBcnJheVtpXVtqXVtrXSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGZsYXR0ZW5lZDtcbn1cblxuZnVuY3Rpb24gemVyb3MoaGVpZ2h0OiBudW1iZXIsIHdpZHRoOiBudW1iZXIsIGxheWVyczogbnVtYmVyID0gMSk6IG51bWJlcltdW11bXSB7XG4gIGNvbnN0IHplcm9BcnJheTogbnVtYmVyW11bXVtdID0gW107XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBoZWlnaHQ7IGkrKykge1xuICAgIGNvbnN0IHJvdzogbnVtYmVyW11bXSA9IFtdO1xuICAgIGZvciAobGV0IGogPSAwOyBqIDwgd2lkdGg7IGorKykge1xuICAgICAgY29uc3QgbGF5ZXI6IG51bWJlcltdID0gW107XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IGxheWVyczsgaysrKSB7XG4gICAgICAgIGxheWVyLnB1c2goMCk7XG4gICAgICB9XG4gICAgICByb3cucHVzaChsYXllcik7XG4gICAgfVxuICAgIHplcm9BcnJheS5wdXNoKHJvdyk7XG4gIH1cblxuICByZXR1cm4gemVyb0FycmF5O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmFuZG9tVmFsdWVzKGxlbmd0aDogbnVtYmVyLCByYW5kb20/OiAoKSA9PiBudW1iZXIpOiBVaW50MzJBcnJheSB7XG4gIC8vIGZhc3QgY3B1LXNpZGUgcmFuZG9tIG51bWJlciBnZW5lcmF0aW9uXG5cbiAgY29uc3QgbWF4Q2h1bmtMZW5ndGggPSA2NTUzNiAvIDQ7XG4gIGNvbnN0IHJlc3VsdCA9IG5ldyBVaW50MzJBcnJheSg0ICogbGVuZ3RoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA0ICogbGVuZ3RoOyBpICs9IG1heENodW5rTGVuZ3RoKSB7XG4gICAgY29uc3QgY2h1bmtMZW5ndGggPSBNYXRoLm1pbihtYXhDaHVua0xlbmd0aCwgNCAqIGxlbmd0aCAtIGkpO1xuICAgIGlmIChyYW5kb20pIHtcbiAgICAgIGZvciAobGV0IGogPSBpOyBqIDwgTWF0aC5taW4oaSArIGNodW5rTGVuZ3RoLCByZXN1bHQubGVuZ3RoKTsgaisrKSByZXN1bHRbal0gPSBNYXRoLmZsb29yKHJhbmRvbSgpICogNDI5NDk2NzI5Nik7XG4gICAgfSBlbHNlIGNyeXB0by5nZXRSYW5kb21WYWx1ZXMocmVzdWx0LnN1YmFycmF5KGksIGkgKyBjaHVua0xlbmd0aCkpO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG4iXSwibmFtZXMiOltdLCJzb3VyY2VSb290IjoiIn0=